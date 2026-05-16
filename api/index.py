from fastapi import FastAPI, HTTPException, Depends, Request, status, UploadFile, File # type: ignore
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm # type: ignore
from fastapi.middleware.cors import CORSMiddleware # type: ignore
from fastapi.responses import StreamingResponse # type: ignore
from pydantic import BaseModel, EmailStr, Field, ConfigDict # type: ignore
from pydantic.functional_validators import BeforeValidator # type: ignore
from typing import List, Optional, Annotated
from datetime import datetime
from bson import ObjectId # type: ignore
import os
import io
import gridfs # type: ignore
from dotenv import load_dotenv # type: ignore

# Load environment variables
load_dotenv()

# --- Module Imports ---
try:
    from database import get_users_collection, get_chats_collection, get_messages_collection, get_gridfs
    from auth import get_password_hash, verify_password, create_access_token
except ImportError:
    from server.database import get_users_collection, get_chats_collection, get_messages_collection, get_gridfs
    from server.auth import get_password_hash, verify_password, create_access_token

import google.generativeai as genai # type: ignore

# --- Pydantic ObjectID Helper for Pydantic v2 ---
PyObjectId = Annotated[str, BeforeValidator(str)]

# --- Pydantic Models ---
class Token(BaseModel):
    access_token: str
    token_type: str

class UserBase(BaseModel):
    email: EmailStr

class UserCreate(UserBase):
    username: str
    password: str

class UserInDB(UserBase):
    id: PyObjectId = Field(alias="_id")
    username: str
    createdAt: Optional[datetime] = None
    lastLogin: Optional[datetime] = None
    profilePicture: Optional[str] = None
    model_config = ConfigDict(populate_by_name=True, arbitrary_types_allowed=True)

class Message(BaseModel):
    id: PyObjectId = Field(alias="_id")
    chat_id: PyObjectId
    sender: str
    text: str
    timestamp: datetime = Field(default_factory=datetime.now)
    model_config = ConfigDict(populate_by_name=True, arbitrary_types_allowed=True)

class Chat(BaseModel):
    id: PyObjectId = Field(alias="_id")
    user_id: PyObjectId
    title: str
    created_at: datetime = Field(default_factory=datetime.now)
    model_config = ConfigDict(populate_by_name=True, arbitrary_types_allowed=True)

class UpdateUser(BaseModel):
    username: Optional[str] = None
    password: Optional[str] = None

class ChangePassword(BaseModel):
    current_password: str
    new_password: str

# --- App Initialization ---
app = FastAPI(title="Legify AI Backend", root_path="/api")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/token")

# Dynamic CORS origins for development and production
origins = []
if os.getenv("NODE_ENV") == "development":
    origins.extend([
        "http://localhost:8080",
        "http://localhost:3000",
        "http://localhost:5173"
    ])
else:
    # Production origins
    cors_origin = os.getenv("CORS_ORIGIN")
    if cors_origin:
        origins.append(cors_origin)
    # Add common Vercel patterns
    origins.extend([
        "https://*.vercel.app",
        "https://legify-ai.vercel.app"
    ])

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure Gemini AI
gemini_api_key = os.getenv("GEMINI_API_KEY")
if gemini_api_key:
    genai.configure(api_key=gemini_api_key)

# --- Authentication Dependency ---
async def get_current_user(token: str = Depends(oauth2_scheme)):
    from jose import JWTError, jwt # type: ignore
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, os.getenv("SECRET_KEY"), algorithms=[os.getenv("ALGORITHM", "HS256")])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    users_collection = get_users_collection()
    user = users_collection.find_one({"_id": ObjectId(user_id)})
    if user is None:
        raise credentials_exception
    return UserInDB(**user)

# --- Health Check Endpoint ---
@app.get("/")
@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "message": "Legify AI Backend is running",
        "timestamp": datetime.now().isoformat(),
        "environment": os.getenv("NODE_ENV", "development")
    }

# --- Authentication Endpoints ---
@app.post("/auth/register", response_model=UserInDB)
async def register(user: UserCreate):
    users_collection = get_users_collection()
    
    # Check if user already exists
    existing_user = users_collection.find_one({
        "$or": [
            {"email": user.email},
            {"username": user.username}
        ]
    })
    if existing_user:
        raise HTTPException(status_code=400, detail="Email or username already registered")
    
    # Create new user
    hashed_password = get_password_hash(user.password)
    user_data = {
        "username": user.username,
        "email": user.email,
        "password": hashed_password,
        "createdAt": datetime.now(),
        "lastLogin": None,
        "profilePicture": None
    }
    
    result = users_collection.insert_one(user_data)
    user_data["_id"] = result.inserted_id
    
    return UserInDB(**user_data)

@app.post("/auth/token", response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    users_collection = get_users_collection()
    user = users_collection.find_one({"username": form_data.username})
    
    if not user or not verify_password(form_data.password, user["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Update last login
    users_collection.update_one(
        {"_id": user["_id"]},
        {"$set": {"lastLogin": datetime.now()}}
    )
    
    access_token = create_access_token(data={"sub": str(user["_id"])})
    return {"access_token": access_token, "token_type": "bearer"}

# --- User Endpoints ---
@app.get("/users/me", response_model=UserInDB)
async def get_current_user_profile(current_user: UserInDB = Depends(get_current_user)):
    return current_user

@app.patch("/users/me", response_model=UserInDB)
async def update_user_profile(user_update: UpdateUser, current_user: UserInDB = Depends(get_current_user)):
    users_collection = get_users_collection()
    update_data = {}
    
    if user_update.username:
        # Check if username is already taken
        existing_user = users_collection.find_one({
            "username": user_update.username,
            "_id": {"$ne": ObjectId(current_user.id)}
        })
        if existing_user:
            raise HTTPException(status_code=400, detail="Username already taken")
        update_data["username"] = user_update.username
    
    if user_update.password:
        update_data["password"] = get_password_hash(user_update.password)
    
    if update_data:
        users_collection.update_one(
            {"_id": ObjectId(current_user.id)},
            {"$set": update_data}
        )
    
    # Return updated user
    updated_user = users_collection.find_one({"_id": ObjectId(current_user.id)})
    return UserInDB(**updated_user)

@app.post("/users/change-password")
async def change_password(password_data: ChangePassword, current_user: UserInDB = Depends(get_current_user)):
    users_collection = get_users_collection()
    user = users_collection.find_one({"_id": ObjectId(current_user.id)})
    
    if not verify_password(password_data.current_password, user["password"]):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    
    hashed_password = get_password_hash(password_data.new_password)
    users_collection.update_one(
        {"_id": ObjectId(current_user.id)},
        {"$set": {"password": hashed_password}}
    )
    
    return {"message": "Password updated successfully"}

# --- Chat Endpoints ---
@app.post("/chats", response_model=Chat)
async def create_chat(title: str, current_user: UserInDB = Depends(get_current_user)):
    chats_collection = get_chats_collection()
    
    chat_data = {
        "user_id": ObjectId(current_user.id),
        "title": title,
        "created_at": datetime.now()
    }
    
    result = chats_collection.insert_one(chat_data)
    chat_data["_id"] = result.inserted_id
    
    return Chat(**chat_data)

@app.get("/chats", response_model=List[Chat])
async def get_user_chats(current_user: UserInDB = Depends(get_current_user)):
    chats_collection = get_chats_collection()
    chats = list(chats_collection.find({"user_id": ObjectId(current_user.id)}).sort("created_at", -1))
    return [Chat(**chat) for chat in chats]

@app.get("/chats/{chat_id}/messages", response_model=List[Message])
async def get_chat_messages(chat_id: str, current_user: UserInDB = Depends(get_current_user)):
    chats_collection = get_chats_collection()
    messages_collection = get_messages_collection()
    
    # Verify chat belongs to user
    chat = chats_collection.find_one({
        "_id": ObjectId(chat_id),
        "user_id": ObjectId(current_user.id)
    })
    if not chat:
        raise HTTPException(status_code=404, detail="Chat not found")
    
    messages = list(messages_collection.find({"chat_id": ObjectId(chat_id)}).sort("timestamp", 1))
    return [Message(**message) for message in messages]

@app.post("/chats/{chat_id}/messages", response_model=Message)
async def send_message(chat_id: str, message_text: str, current_user: UserInDB = Depends(get_current_user)):
    chats_collection = get_chats_collection()
    messages_collection = get_messages_collection()
    
    # Verify chat belongs to user
    chat = chats_collection.find_one({
        "_id": ObjectId(chat_id),
        "user_id": ObjectId(current_user.id)
    })
    if not chat:
        raise HTTPException(status_code=404, detail="Chat not found")
    
    # Save user message
    user_message_data = {
        "chat_id": ObjectId(chat_id),
        "sender": "user",
        "text": message_text,
        "timestamp": datetime.now()
    }
    user_message_result = messages_collection.insert_one(user_message_data)
    user_message_data["_id"] = user_message_result.inserted_id
    
    # Generate AI response
    try:
        model = genai.GenerativeModel('gemini-1.5-pro')
        
        # Get recent conversation history
        recent_messages = list(messages_collection.find(
            {"chat_id": ObjectId(chat_id)}
        ).sort("timestamp", -1).limit(10))
        
        # Build conversation context
        conversation_context = "You are Legify AI, a legal assistant specialized in Indian law. "
        conversation_context += "Provide helpful, accurate legal information while being clear that this is not formal legal advice. "
        conversation_context += "Recent conversation:\n"
        
        for msg in reversed(recent_messages[:-1]):  # Exclude the current message
            conversation_context += f"{msg['sender']}: {msg['text']}\n"
        
        conversation_context += f"user: {message_text}\n"
        conversation_context += "Legify AI:"
        
        response = model.generate_content(conversation_context)
        ai_response = response.text
        
        # Save AI response
        ai_message_data = {
            "chat_id": ObjectId(chat_id),
            "sender": "ai",
            "text": ai_response,
            "timestamp": datetime.now()
        }
        ai_message_result = messages_collection.insert_one(ai_message_data)
        ai_message_data["_id"] = ai_message_result.inserted_id
        
        return Message(**ai_message_data)
        
    except Exception as e:
        # If AI fails, return error message
        error_message_data = {
            "chat_id": ObjectId(chat_id),
            "sender": "ai",
            "text": "I apologize, but I'm experiencing technical difficulties. Please try again later.",
            "timestamp": datetime.now()
        }
        error_message_result = messages_collection.insert_one(error_message_data)
        error_message_data["_id"] = error_message_result.inserted_id
        
        return Message(**error_message_data)

@app.delete("/chats/{chat_id}")
async def delete_chat(chat_id: str, current_user: UserInDB = Depends(get_current_user)):
    chats_collection = get_chats_collection()
    messages_collection = get_messages_collection()
    
    # Verify chat belongs to user
    chat = chats_collection.find_one({
        "_id": ObjectId(chat_id),
        "user_id": ObjectId(current_user.id)
    })
    if not chat:
        raise HTTPException(status_code=404, detail="Chat not found")
    
    # Delete all messages in the chat
    messages_collection.delete_many({"chat_id": ObjectId(chat_id)})
    
    # Delete the chat
    chats_collection.delete_one({"_id": ObjectId(chat_id)})
    
    return {"message": "Chat deleted successfully"}

# Export the app for Vercel
handler = app
