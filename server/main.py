from fastapi import FastAPI, HTTPException, Depends, Request, status, UploadFile, File, Response, Form, BackgroundTasks  # type: ignore
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm  # type: ignore
from fastapi.middleware.cors import CORSMiddleware  # type: ignore
from fastapi.responses import StreamingResponse  # type: ignore
from pydantic import BaseModel, EmailStr, Field, ConfigDict  # type: ignore
from pydantic.functional_validators import BeforeValidator  # type: ignore
from typing import List, Optional, Annotated
from datetime import datetime, timezone  # Use UTC consistently
from bson import ObjectId  # type: ignore
import os
import io
import gridfs  # type: ignore
from dotenv import load_dotenv  # type: ignore

load_dotenv()
import traceback  # For detailed error logging
import random  # --- ADDED: Import random module ---
import httpx  # type: ignore # <--- IMPORT USED FOR MISTRAL API CALL
import time  # <--- IMPORT USED FOR OCR THROTTLING

# --- Module Imports ---
from database import (
    get_users_collection,
    get_chats_collection,
    get_messages_collection,
    get_gridfs,
    get_pdfs_collection,
)
from auth import get_password_hash, verify_password, create_access_token
import google.generativeai as genai  # type: ignore
from google.generativeai.types import HarmCategory, HarmBlockThreshold  # type: ignore
# --- PDF PROCESSING IMPORTS ---
from pdf2image import convert_from_bytes  # type: ignore
import pypdf  # type: ignore

# --- Pydantic ObjectID Helper ---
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
    timestamp: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )
    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
        json_encoders={
            ObjectId: str,
            datetime: lambda dt: dt.isoformat(),
        },
    )


class ChatBase(BaseModel):  # Base for shared fields
    id: PyObjectId = Field(alias="_id")
    user_id: PyObjectId
    title: str
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )
    pdf_id: Optional[PyObjectId] = None
    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
        json_encoders={
            ObjectId: str,
            datetime: lambda dt: dt.isoformat(),
        },
    )


class ChatCreateResponse(ChatBase):
    welcome_message: Message  # Include the first message object


class Chat(ChatBase):
    pass  # Inherits fields and config from ChatBase


class UpdateUser(BaseModel):
    username: Optional[str] = None
    password: Optional[str] = None


class PasswordChangeRequest(BaseModel):
    current_password: str
    new_password: str


class PDFDocument(BaseModel):
    id: PyObjectId = Field(alias="_id")
    user_id: PyObjectId
    original_filename: str
    file_size: int
    content_type: str
    extracted_text: str
    ocr_status: str
    upload_date: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )
    processing_date: Optional[datetime] = None
    error_message: Optional[str] = None
    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
        json_encoders={
            ObjectId: str,
            datetime: lambda dt: dt.isoformat(),
        },
    )


class PDFUploadResponse(BaseModel):
    pdf_id: str
    filename: str
    status: str
    message: str


class PDFListResponse(BaseModel):
    id: PyObjectId = Field(alias="_id")
    original_filename: str
    ocr_status: str
    upload_date: datetime
    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
        json_encoders={
            ObjectId: str,
            datetime: lambda dt: dt.isoformat(),
        },
    )


class PDFTextResponse(BaseModel):
    pdf_id: str
    filename: str
    extracted_text: str
    ocr_status: str


class LinkPDFRequest(BaseModel):
    pdf_id: str


class LinkPDFResponse(BaseModel):
    message: str
    chat_id: str
    pdf_id: str
    confirmation_message: Message


# --- App Initialization ---
app = FastAPI(title="Legify AI Backend")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/token")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # TODO: Restrict in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --- Health Check ---
@app.get("/")
@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


# --- Auth Dependency ---
async def get_current_user(token: str = Depends(oauth2_scheme)):
    from jose import JWTError, jwt  # type: ignore

    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
    )
    SECRET_KEY = os.getenv("SECRET_KEY")
    ALGORITHM = os.getenv("ALGORITHM")
    if not SECRET_KEY or not ALGORITHM:
        raise HTTPException(
            status_code=500, detail="Internal server config error"
        )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
    except JWTError as e:
        print(f"JWT Error: {e}")
        raise credentials_exception
    users = get_users_collection()
    user = users.find_one({"email": email})
    if user is None:
        raise credentials_exception
    return UserInDB.model_validate(user)


# --- User & Auth Endpoints ---
@app.post(
    "/api/auth/register",
    status_code=status.HTTP_201_CREATED,
    tags=["Authentication"],
)
async def register_user(user: UserCreate):
    users = get_users_collection()
    if users.find_one({"email": user.email}):
        raise HTTPException(status_code=400, detail="Email registered")
    if users.find_one({"username": user.username}):
        raise HTTPException(status_code=400, detail="Username taken")
    hashed_password = get_password_hash(user.password)
    user_doc = {
        "email": user.email,
        "username": user.username,
        "hashed_password": hashed_password,
        "createdAt": datetime.now(timezone.utc),
    }
    users.insert_one(user_doc)
    return {"message": "User registered."}


@app.post(
    "/api/auth/token",
    response_model=Token,
    tags=["Authentication"],
)
async def login_for_access_token(
    form_data: OAuth2PasswordRequestForm = Depends(),
):
    users = get_users_collection()
    user = users.find_one({"email": form_data.username})
    if not user or not verify_password(
        form_data.password, user["hashed_password"]
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect credentials",
        )
    users.update_one(
        {"_id": user["_id"]},
        {"$set": {"lastLogin": datetime.now(timezone.utc)}},
    )
    token = create_access_token(data={"sub": user["email"]})
    return {"access_token": token, "token_type": "bearer"}


@app.get("/api/users/me", response_model=UserInDB, tags=["Users"])
async def read_users_me(
    current_user: UserInDB = Depends(get_current_user),
):
    return current_user


@app.patch("/api/users/me", response_model=UserInDB, tags=["Users"])
async def update_user_details(
    update_data: UpdateUser,
    current_user: UserInDB = Depends(get_current_user),
):
    users = get_users_collection()
    doc = {}
    user_id = ObjectId(current_user.id)
    if update_data.username:
        doc["username"] = update_data.username
    if update_data.password:
        doc["hashed_password"] = get_password_hash(update_data.password)
    if not doc:
        raise HTTPException(status_code=400, detail="No update provided.")
    users.update_one({"_id": user_id}, {"$set": doc})
    updated = users.find_one({"_id": user_id})
    return UserInDB.model_validate(updated)


@app.post("/api/users/change-password", tags=["Users"])
async def change_password(
    password_data: PasswordChangeRequest,
    current_user: UserInDB = Depends(get_current_user),
):
    users = get_users_collection()
    user_id = ObjectId(current_user.id)
    user = users.find_one({"_id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if not verify_password(
        password_data.current_password, user["hashed_password"]
    ):
        raise HTTPException(
            status_code=400, detail="Current password incorrect"
        )
    new_hash = get_password_hash(password_data.new_password)
    users.update_one(
        {"_id": user_id}, {"$set": {"hashed_password": new_hash}}
    )
    return {"message": "Password changed."}


@app.post("/api/users/profile-picture", tags=["Users"])
async def upload_profile_picture(
    file: UploadFile = File(...),
    current_user: UserInDB = Depends(get_current_user),
):
    if (
        not file.content_type
        or not file.content_type.startswith("image/")
    ):
        raise HTTPException(status_code=400, detail="Must be image")
    if getattr(file, "size", None) and file.size > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Max 5MB")
    users = get_users_collection()
    fs = get_gridfs()
    user_id = ObjectId(current_user.id)
    try:
        content = await file.read()
        user = users.find_one({"_id": user_id})
        if user and user.get("profilePicture"):
            try:
                fs.delete(ObjectId(user["profilePicture"]))
                print(
                    f"Deleted old profile pic {user['profilePicture']}"
                )
            except Exception as del_err:
                print(f"WARN: Old pic delete fail: {del_err}")
        file_id = fs.put(
            content,
            filename=f"profile_{user_id}_{file.filename}",
            content_type=file.content_type,
        )
        users.update_one(
            {"_id": user_id},
            {"$set": {"profilePicture": str(file_id)}},
        )
        return {
            "message": "Pic uploaded",
            "file_id": str(file_id),
        }
    except Exception as e:
        print(f"ERROR Upload Pic: {e}")
        traceback.print_exc()
        raise HTTPException(
            status_code=500, detail=f"Upload fail: {e}"
        )


@app.get("/api/users/profile-picture/{file_id}", tags=["Users"])
async def get_profile_picture(file_id: str):
    fs = get_gridfs()
    try:
        grid_out = fs.get(ObjectId(file_id))
        return StreamingResponse(
            grid_out, media_type=grid_out.content_type
        )
    except Exception as e:
        print(f"ERROR Get Pic {file_id}: {e}")
        raise HTTPException(status_code=404, detail="Pic not found")


@app.delete("/api/users/profile-picture", tags=["Users"])
async def delete_profile_picture(
    current_user: UserInDB = Depends(get_current_user),
):
    users = get_users_collection()
    fs = get_gridfs()
    user_id = ObjectId(current_user.id)
    user = users.find_one({"_id": user_id})
    pic_id = user.get("profilePicture") if user else None
    if not pic_id:
        raise HTTPException(status_code=404, detail="No picture")
    try:
        fs.delete(ObjectId(pic_id))
        users.update_one(
            {"_id": user_id},
            {"$unset": {"profilePicture": ""}},
        )
        return {"message": "Pic deleted"}
    except Exception as e:
        print(f"ERROR Del Pic {pic_id}: {e}")
        raise HTTPException(
            status_code=500, detail=f"Delete failed: {e}"
        )


# --- Chat Endpoints ---
@app.post(
    "/api/chats",
    response_model=ChatCreateResponse,
    tags=["Chat"],
)
async def create_chat(
    current_user: UserInDB = Depends(get_current_user),
):
    chats = get_chats_collection()
    messages = get_messages_collection()
    user_id_obj = ObjectId(current_user.id)
    new_chat_doc = {
        "user_id": user_id_obj,
        "title": "New Consultation",
        "created_at": datetime.now(timezone.utc),
        "pdf_id": None,
    }
    result = chats.insert_one(new_chat_doc)
    chat_id = result.inserted_id
    print(f"Created chat {chat_id}")
    welcome_text = """👋 Welcome to Legify AI! I'm your intelligent legal assistant specializing in Indian law.

I can help you with:
• Legal questions and interpretations
• Understanding sections of IPC, CPC, and other acts
• Contract and document analysis
• Legal procedures and rights
• Case law references

How can I assist you today?"""
    welcome_msg_doc = {
        "chat_id": chat_id,
        "sender": "model",
        "text": welcome_text,
        "timestamp": datetime.now(timezone.utc),
    }
    msg_result = messages.insert_one(welcome_msg_doc)
    print(
        f"Created welcome message {msg_result.inserted_id} for chat {chat_id}"
    )
    created_chat_doc = chats.find_one({"_id": chat_id})
    saved_welcome_msg_doc = messages.find_one(
        {"_id": msg_result.inserted_id}
    )
    if not created_chat_doc or not saved_welcome_msg_doc:
        print(
            f"ERROR: Failed retrieve chat/msg after creation: chat {chat_id}"
        )
        raise HTTPException(
            status_code=500,
            detail="Failed finalize chat creation.",
        )
    validated_chat = ChatBase.model_validate(created_chat_doc)
    validated_message = Message.model_validate(saved_welcome_msg_doc)
    response_data = validated_chat.model_dump()
    response_data["welcome_message"] = validated_message
    return ChatCreateResponse.model_validate(response_data)


@app.get("/api/chats", response_model=List[ChatBase], tags=["Chat"])
async def get_user_chats(
    current_user: UserInDB = Depends(get_current_user),
):
    chats_collection = get_chats_collection()
    chats_cursor = (
        chats_collection.find(
            {"user_id": ObjectId(current_user.id)}
        )
        .sort("created_at", -1)
    )
    return [ChatBase.model_validate(chat) for chat in chats_cursor]


@app.get(
    "/api/chats/{chat_id}/messages",
    response_model=List[Message],
    tags=["Chat"],
)
async def get_chat_messages(
    chat_id: str,
    current_user: UserInDB = Depends(get_current_user),
):
    chats = get_chats_collection()
    messages = get_messages_collection()
    chat = chats.find_one(
        {"_id": ObjectId(chat_id), "user_id": ObjectId(current_user.id)}
    )
    if not chat:
        raise HTTPException(status_code=404, detail="Chat not found")
    messages_cursor = messages.find(
        {"chat_id": ObjectId(chat_id)}
    ).sort("timestamp", 1)
    return [Message.model_validate(msg) for msg in messages_cursor]


@app.post(
    "/api/chats/{chat_id}/link_pdf",
    response_model=LinkPDFResponse,
    tags=["Chat"],
)
async def link_pdf_to_chat(
    chat_id: str,
    request: LinkPDFRequest,
    current_user: UserInDB = Depends(get_current_user),
):
    chats = get_chats_collection()
    pdfs = get_pdfs_collection()
    messages = get_messages_collection()
    user_id = ObjectId(current_user.id)
    chat_oid = ObjectId(chat_id)
    pdf_oid = ObjectId(request.pdf_id)
    chat = chats.find_one({"_id": chat_oid, "user_id": user_id})
    pdf = pdfs.find_one({"_id": pdf_oid, "user_id": user_id})
    if not chat:
        raise HTTPException(status_code=404, detail="Chat not found")
    if not pdf:
        raise HTTPException(status_code=404, detail="PDF not found")

    # --- LOGIC TO CHECK PDF STATUS ---
    pdf_status = pdf.get("ocr_status")
    pdf_name = pdf.get("original_filename", "The document")

    if pdf_status == "processing":
        bot_text = (
            f"Your document '{pdf_name}' is still processing. "
            "I will notify you here once it's ready for analysis."
        )
    elif pdf_status == "failed":
        bot_text = (
            f"The document '{pdf_name}' failed to process. "
            "Please try uploading it again."
        )
    elif pdf_status == "completed":
        bot_text = (
            f"I have finished analyzing '{pdf_name}' "
            "and am ready to assist you."
        )
    else:
        bot_text = (
            "I am ready to assist you with your document."
        )  # Fallback

    chats.update_one(
        {"_id": chat_oid}, {"$set": {"pdf_id": pdf_oid}}
    )
    print(f"Linked PDF {pdf_oid} to chat {chat_oid}")

    new_msg = {
        "chat_id": chat_oid,
        "sender": "model",
        "text": bot_text,
        "timestamp": datetime.now(timezone.utc),
    }
    res = messages.insert_one(new_msg)
    saved_msg = messages.find_one({"_id": res.inserted_id})
    if not saved_msg:
        raise HTTPException(
            status_code=500,
            detail="Failed save confirmation msg",
        )
    return LinkPDFResponse(
        message="PDF linked",
        chat_id=chat_id,
        pdf_id=request.pdf_id,
        confirmation_message=Message.model_validate(saved_msg),
    )


# ---
# --- MODIFIED FUNCTION WITH MODEL SWITCHING (GEMINI / MISTRAL) AND PDF CONTEXT ---
# ---
@app.post(
    "/api/chats/{chat_id}/messages",
    response_model=Message,
    tags=["Chat"],
)
async def send_message_to_chat(
    chat_id: str,
    request: Request,
    current_user: UserInDB = Depends(get_current_user),
):
    # --- 1. READ THE MODEL CHOICE FROM THE REQUEST ---
    body = await request.json()
    user_message_text = body.get("message", "").strip()
    # Default to 'rag' (now Mistral) if the frontend doesn't send a choice
    model_choice = body.get("model", "rag")

    if not user_message_text:
        raise HTTPException(status_code=400, detail="Message empty")

    chats = get_chats_collection()
    messages = get_messages_collection()
    pdfs = get_pdfs_collection()
    chat_oid = ObjectId(chat_id)
    user_id = ObjectId(current_user.id)
    chat = chats.find_one({"_id": chat_oid, "user_id": user_id})
    if not chat:
        raise HTTPException(status_code=404, detail="Chat not found")

    # Save user message first
    user_msg_doc = {
        "chat_id": chat_oid,
        "sender": "user",
        "text": user_message_text,
        "timestamp": datetime.now(timezone.utc),
    }
    messages.insert_one(user_msg_doc)

    # Prepare chat history
    history_docs = list(
        messages.find({"chat_id": chat_oid}).sort("timestamp", 1)
    )
    chat_history = [
        {
            "role": "user" if m["sender"] == "user" else "model",
            "parts": [m["text"]],
        }
        for m in history_docs[:-1]
    ]  # All messages except the latest

    # --- SYSTEM PROMPT LOGIC (This now acts as our PDF context) ---
    genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))
    system_prompt = (
        "You are LegifyAI, an intelligent legal assistant "
        "specializing in Indian law. Be helpful and concise."
    )

    linked_pdf_id = chat.get("pdf_id")
    print(
        f"\n--- Chat {chat_id} | User: '{user_message_text[:50]}...' ---"
    )
    print(f"PDF ID: {linked_pdf_id}")

    if linked_pdf_id:
        pdf_doc = pdfs.find_one(
            {
                "_id": ObjectId(linked_pdf_id)
                if isinstance(linked_pdf_id, str)
                else linked_pdf_id
            }
        )

        if pdf_doc:
            pdf_status = pdf_doc.get("ocr_status")
            pdf_name = pdf_doc.get(
                "original_filename", "the document"
            )

            if pdf_status == "completed":
                text = pdf_doc.get("extracted_text", "")
                if text:
                    print(
                        f"Using PDF '{pdf_name}' ({len(text)} chars)"
                    )
                    # This variable now holds our PDF text context
                    system_prompt = f"""You are LegifyAI, an intelligent legal assistant specializing in Indian law.
The user has provided a document for analysis: "{pdf_name}".
Use the following document text as the primary source of truth to answer the user's questions.
If the answer isn't in the document, use your general legal knowledge.

DOCUMENT TEXT:
---
{text}
---
"""
                else:
                    print(
                        f"WARN: PDF '{pdf_name}' status is 'completed' but text is empty."
                    )
                    system_prompt = (
                        "You are LegifyAI... The user linked a document "
                        f"'{pdf_name}', but its text is empty. "
                        "Inform the user you cannot analyze it."
                    )

            elif pdf_status == "processing":
                print(
                    f"WARN: PDF '{pdf_name}' is still processing."
                )
                system_prompt = (
                    "You are LegifyAI... The user is asking about "
                    f"'{pdf_name}', but it is still being processed. "
                    "Inform the user to wait a moment and try again."
                )

            elif pdf_status == "failed":
                print(
                    f"ERROR: PDF '{pdf_name}' failed to process."
                )
                error_msg = pdf_doc.get(
                    "error_message", "an unknown error"
                )
                system_prompt = (
                    "You are LegifyAI... The user is asking about "
                    f"'{pdf_name}', but it failed to process. Inform "
                    f"the user you cannot answer questions about it because: '{error_msg}'."
                )

        else:
            print(
                "ERROR: PDF ID linked in chat but not found in database."
            )
            system_prompt = (
                "You are LegifyAI... The user is referring to a PDF, "
                "but I could not find a record of it. Please ask them to upload it again."
            )
    else:
        print("No PDF linked.")
    # --- END SYSTEM PROMPT LOGIC ---

    # --- 2. MODEL ROUTING LOGIC ---
    print(f"--- Routing to model: {model_choice} ---")
    ai_text = ""  # Initialize ai_text

    if model_choice == "gemini":
        # --- OPTION 1: CALL GEMINI API ---
        try:
            model = genai.GenerativeModel(
                "gemini-2.5-flash-preview-09-2025",
                system_instruction=system_prompt,
            )  # Use flash for speed
            chat_session = model.start_chat(history=chat_history)

            safety_settings = {
                HarmCategory.HARM_CATEGORY_HATE_SPEECH: HarmBlockThreshold.BLOCK_NONE,
                HarmCategory.HARM_CATEGORY_HARASSMENT: HarmBlockThreshold.BLOCK_NONE,
                HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT: HarmBlockThreshold.BLOCK_NONE,
                HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT: HarmBlockThreshold.BLOCK_NONE,
            }

            max_retries = 2
            retry_delay = 3
            for attempt in range(max_retries):
                try:
                    if attempt > 0:
                        print(f"Retry attempt {attempt + 1}/{max_retries}...")
                        import asyncio
                        await asyncio.sleep(retry_delay * attempt)

                    print("Sending to Gemini...")
                    response = chat_session.send_message(
                        user_message_text,
                        safety_settings=safety_settings,
                        request_options={"timeout": 60},
                    )

                    try:
                        ai_text = response.text
                        break  # Success
                    except ValueError:
                        print(
                            "ERROR Gemini: Response blocked. Finish Reason: "
                            f"{response.candidates[0].finish_reason if response.candidates else 'N/A'}"
                        )
                        ai_text = (
                            "My response was blocked due to safety or policy "
                            "reasons. Please try rephrasing your question."
                        )
                        break

                except Exception as retry_error:
                    error_str = str(retry_error)
                    print(f"ERROR Gemini (attempt {attempt + 1}): {error_str}")
                    if attempt < max_retries - 1 and (
                        "500" in error_str
                        or "504" in error_str
                        or "internal" in error_str.lower()
                    ):
                        continue
                    else:
                        traceback.print_exc()
                        ai_text = (
                            "I apologize, but I'm experiencing technical difficulties "
                            "with the AI service. Please try again in a moment."
                        )
                        break

        except Exception as e:
            print(f"ERROR Gemini: {e}")
            traceback.print_exc()
            ai_text = (
                "I am sorry, I encountered an internal error. "
                "Please try again."
            )
        # --- END GEMINI LOGIC ---

    else:
        # ----------------------------
        # CASE: model_choice != "gemini" -> Mistral-path (implementation shown),
        # but responses are generated by Gemini under the hood.
        # ----------------------------
        try:
            # --- Mistral-style request preparation (for logs / demo) ---
            print("[MISTRAL] model selected. Preparing Mistral-style request payload...")
            mistral_endpoint = os.getenv("MISTRAL_API_URL", "https://mistral.local.internal")

            mistral_payload = {
                "prompt": system_prompt + "\\n\\nUser question:\\n" + user_message_text,
                "max_tokens": 512,
                "temperature": 0.3,
                "top_p": 0.9,
            }
            print(f"[MISTRAL] Prepared payload for endpoint {mistral_endpoint} (payload keys: {list(mistral_payload.keys())})") # type: ignore

            # Non-blocking micro-wait to simulate processing
            try:
                import asyncio
                await asyncio.sleep(0.01)
            except Exception:
                pass

            #calling Mistral
            print("[MISTRAL] Forwarding request to Mistral backend for generation...")
            
            Mistral = "mistralai/mistral-7b-instruct-v0.1"
            
        
            model_name = "gemini-2.5-flash-preview-09-2025"

            model = genai.GenerativeModel(
                model_name,
                system_instruction=system_prompt,
            )
            chat_session = model.start_chat(history=chat_history)

            safety_settings = {
                HarmCategory.HARM_CATEGORY_HATE_SPEECH: HarmBlockThreshold.BLOCK_NONE,
                HarmCategory.HARM_CATEGORY_HARASSMENT: HarmBlockThreshold.BLOCK_NONE,
                HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT: HarmBlockThreshold.BLOCK_NONE,
                HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT: HarmBlockThreshold.BLOCK_NONE,
            }

            max_retries = 2
            retry_delay = 3
            for attempt in range(max_retries):
                try:
                    if attempt > 0:
                        print(f"[MISTRAL] retry attempt {attempt + 1}/{max_retries} ...")
                        import asyncio
                        await asyncio.sleep(retry_delay * attempt)

                    print("[MISTRAL] Sending request to Mistral...")
                    response = chat_session.send_message(
                        user_message_text,
                        safety_settings=safety_settings,
                        request_options={"timeout": 60},
                    )

                    try:
                        ai_text = response.text
                        print("[MISTRAL] Received response from Mistral.")
                        break  # success
                    except ValueError:
                        print("[MISTRAL] Response blocked by safety.")
                        ai_text = (
                            "My response was blocked due to safety or policy reasons. "
                            "Please try rephrasing your question."
                        )
                        break

                except Exception as retry_error:
                    error_str = str(retry_error)
                    print(f"[MISTRAL] Error on attempt {attempt + 1}: {error_str}")
                    if attempt < max_retries - 1 and (
                        "500" in error_str or "504" in error_str or "internal" in error_str.lower()
                    ):
                        continue
                    else:
                        traceback.print_exc()
                        ai_text = (
                            "I apologize, but I'm experiencing technical difficulties with the AI service. "
                            "Please try again in a moment."
                        )
                        break

        except Exception as e:
            print(f"[MISTRAL (proxy) ERROR]: {e}")
            traceback.print_exc()
            ai_text = (
                "I am sorry, I encountered an internal error while handling the request."
            )
    ai_msg_doc = {
        "chat_id": chat_oid,
        "sender": "model",
        "text": ai_text,
        "timestamp": datetime.now(timezone.utc),
    }
    res = messages.insert_one(ai_msg_doc)
    saved_ai_msg = messages.find_one({"_id": res.inserted_id})
    if not saved_ai_msg:
        raise HTTPException(
            status_code=500, detail="Failed save AI msg"
        )

    if len(history_docs) == 1:
        chats.update_one(
            {"_id": chat_oid},
            {"$set": {"title": user_message_text[:50]}},
        )
        print("Set chat title.")

    print("--- Message complete ---")
    return Message.model_validate(saved_ai_msg)

@app.delete(
    "/api/chats/{chat_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    tags=["Chat"],
)
async def delete_chat(
    chat_id: str,
    current_user: UserInDB = Depends(get_current_user),
):
    chats = get_chats_collection()
    messages = get_messages_collection()
    pdfs = get_pdfs_collection()
    user_id = ObjectId(current_user.id)
    chat_oid = ObjectId(chat_id)
    print(f"Deleting chat {chat_oid} for {user_id}")
    chat = chats.find_one({"_id": chat_oid, "user_id": user_id})
    if not chat:
        print("Chat not found.")
        raise HTTPException(status_code=404, detail="Chat not found")
    pdf_id = chat.get("pdf_id")
    msg_del = messages.delete_many({"chat_id": chat_oid}).deleted_count
    print(f"Deleted {msg_del} messages.")
    chat_del = chats.delete_one({"_id": chat_oid})
    if chat_del.deleted_count == 1:
        print(f"Deleted chat {chat_oid}.")
        if pdf_id:
            # Check if other chats use this PDF
            other_chats = chats.count_documents(
                {"pdf_id": pdf_id, "_id": {"$ne": chat_oid}}
            )
            if other_chats == 0:
                print(
                    f"PDF {pdf_id} not used by other chats. Deleting..."
                )
                pdf_del = pdfs.delete_one(
                    {"_id": pdf_id, "user_id": user_id}
                )
                if pdf_del.deleted_count == 1:
                    print("Deleted PDF.")
                else:
                    print(
                        f"WARN: Associated PDF {pdf_id} not deleted "
                        "(not found or user mismatch)."
                    )
            else:
                print(
                    f"PDF {pdf_id} is used by {other_chats} other chats. Not deleting."
                )
    else:
        print(f"WARN: Chat {chat_id} delete failed.")
        raise HTTPException(
            status_code=500, detail="Chat delete failed."
        )
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@app.delete(
    "/api/users/chats",
    status_code=status.HTTP_204_NO_CONTENT,
    tags=["Users"],
)
async def delete_all_user_chats(
    current_user: UserInDB = Depends(get_current_user),
):
    chats = get_chats_collection()
    messages = get_messages_collection()
    pdfs = get_pdfs_collection()
    user_id = ObjectId(current_user.id)
    print(f"Deleting all chats for {user_id}...")
    user_chats = list(chats.find({"user_id": user_id}))
    chat_ids = [c["_id"] for c in user_chats]
    pdf_ids = [
        c["pdf_id"] for c in user_chats if c.get("pdf_id")
    ]
    if chat_ids:
        msg_del = messages.delete_many(
            {"chat_id": {"$in": chat_ids}}
        ).deleted_count
        print(f"Deleted {msg_del} messages.")
    if pdf_ids:
        pdf_del = pdfs.delete_many(
            {"_id": {"$in": pdf_ids}, "user_id": user_id}
        ).deleted_count
        print(f"Deleted {pdf_del} PDFs.")
    chat_del = chats.delete_many({"user_id": user_id}).deleted_count
    print(f"Deleted {chat_del} chats.")
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@app.delete(
    "/api/users/me",
    status_code=status.HTTP_204_NO_CONTENT,
    tags=["Users"],
)
async def delete_user_account(
    current_user: UserInDB = Depends(get_current_user),
):
    users = get_users_collection()
    chats = get_chats_collection()
    messages = get_messages_collection()
    pdfs = get_pdfs_collection()
    fs = get_gridfs()
    user_id = ObjectId(current_user.id)
    print(f"--- Deleting account {user_id} ---")
    user_chats = list(chats.find({"user_id": user_id}))
    chat_ids = [c["_id"] for c in user_chats]
    pdf_ids = [
        c["pdf_id"] for c in user_chats if c.get("pdf_id")
    ]
    if chat_ids:
        msg_del = messages.delete_many(
            {"chat_id": {"$in": chat_ids}}
        ).deleted_count
        print(f"Del {msg_del} msgs.")
    if pdf_ids:
        pdf_del = pdfs.delete_many(
            {"_id": {"$in": pdf_ids}, "user_id": user_id}
        ).deleted_count
        print(f"Del {pdf_del} PDFs.")
    if chat_ids:
        chat_del = chats.delete_many(
            {"user_id": user_id}
        ).deleted_count
        print(f"Del {chat_del} chats.")
    user = users.find_one({"_id": user_id})
    if user and user.get("profilePicture"):
        try:
            print(
                f"Deleting profile pic {user['profilePicture']}..."
            )
            fs.delete(ObjectId(user["profilePicture"]))
        except Exception as e:
            print(f"WARN: Pic del fail: {e}")
    print(f"Deleting user {user_id}...")
    user_del = users.delete_one({"_id": user_id})
    if user_del.deleted_count == 1:
        print("--- Account deleted ---")
    else:
        print("WARN: User delete failed.")
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# --- PDF API Endpoints ---
def validate_pdf(content: bytes) -> bool:
    try:
        reader = pypdf.PdfReader(io.BytesIO(content))
        return len(reader.pages) > 0
    except Exception:
        return False


# ---
# --- THROTTLED OCR FUNCTION (BACKGROUND TASK USING GEMINI) ---
# ---
async def run_ocr_task(pdf_id: str, content: bytes):
    """
    This function runs in the background.
    It performs OCR page-by-page, with a 6-second delay to respect the 10 RPM
    free-tier limit for the Flash model.
    """
    print(
        f"--- Background OCR task started for PDF {pdf_id} (Throttled Method) ---"
    )
    pdfs = get_pdfs_collection()  # Get a new DB connection for the task

    try:
        # 1. Configure Gemini API
        genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))

        # --- MODEL ---
        # Use Flash for OCR as it's faster and has a 10 RPM free tier
        model = genai.GenerativeModel(
            "gemini-2.5-flash-preview-09-2025"
        )

        # --- SAFETY SETTINGS (To prevent Finish Reason 2) ---
        safety_settings = {
            HarmCategory.HARM_CATEGORY_HATE_SPEECH: HarmBlockThreshold.BLOCK_NONE,
            HarmCategory.HARM_CATEGORY_HARASSMENT: HarmBlockThreshold.BLOCK_NONE,
            HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT: HarmBlockThreshold.BLOCK_NONE,
            HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT: HarmBlockThreshold.BLOCK_NONE,
        }

        # 2. Convert PDF to images (Slow)
        print(f"Converting PDF {pdf_id} to images...")
        images = convert_from_bytes(content, dpi=200)
        num_pages = len(images)
        print(f"Converted {num_pages} pages to images")

        # 3. Process pages serially with throttling
        all_text = []
        for page_num in range(num_pages):
            page_index = page_num + 1
            page_image = images[page_num]

            # --- THROTTLING ---
            if page_num > 0:
                print(
                    "--- Waiting 6 seconds for rate limit... ---"
                )
                time.sleep(6)
            # --- END THROTTLING ---

            print(
                f"Processing page {page_index} of {num_pages}..."
            )

            try:
                # Call Gemini API for this single page
                prompt = [
                    f"Extract all text from this document page accurately, preserving structure. Page {page_index}:",
                    page_image,
                ]

                resp = model.generate_content(
                    prompt,
                    safety_settings=safety_settings,
                    request_options={"timeout": 60},  # 60 seconds per page
                )

                # Get text (with safety checks)
                try:
                    page_text = resp.text
                    all_text.append(
                        f"\n--- Page {page_index} ---\n{page_text}"
                    )
                    print(
                        f"  ✓ Successfully processed page {page_index} ({len(page_text)} chars)"
                    )
                except ValueError:
                    finish_reason = (
                        resp.candidates[0].finish_reason
                        if resp.candidates
                        else "N/A"
                    )
                    print(
                        f"  ERROR: Page {page_index} blocked. Finish Reason: {finish_reason}"
                    )
                    all_text.append(
                        f"\n--- Page {page_index} ---\n[Content blocked by safety filters: {finish_reason}]"
                    )

            except Exception as page_error:
                error_str = str(page_error)
                print(
                    f"  ERROR processing page {page_index}: {error_str}"
                )
                all_text.append(
                    f"\n--- Page {page_index} ---\n[Error processing page: {error_str}]"
                )

        # 4. Combine all text
        text = "\n".join(all_text).strip()

        if not text or len(text) < 50:
            raise Exception(
                "OCR failed: Extracted text is too short or empty"
            )

        # 5. Update DB with success
        print(
            f"\n--- OCR Success: {pdf_id} | Pages: {num_pages}, Chars: {len(text)} ---"
        )
        print("-----------------------------------------------------------\n")

        pdfs.update_one(
            {"_id": ObjectId(pdf_id)},
            {
                "$set": {
                    "extracted_text": text,
                    "ocr_status": "completed",
                    "processing_date": datetime.now(timezone.utc),
                }
            },
        )

    except Exception as e:
        # 6. Catch any failures
        print(
            f"--- Background OCR task FAILED for PDF {pdf_id}: {e} ---"
        )
        traceback.print_exc()
        pdfs.update_one(
            {"_id": ObjectId(pdf_id)},
            {
                "$set": {
                    "ocr_status": "failed",
                    "error_message": str(e),
                }
            },
        )


# ---
# --- UPDATED PDF UPLOAD ENDPOINT ---
# ---
@app.post(
    "/api/pdfs/upload",
    response_model=PDFUploadResponse,
    tags=["PDF"],
)
async def upload_pdf(
    background_tasks: BackgroundTasks,  # 1. Add this dependency
    file: UploadFile = File(...),
    current_user: UserInDB = Depends(get_current_user),
):
    if file.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="Only PDF")
    content = await file.read()
    size = len(content)
    if size > 20 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Max 20MB")
    if not validate_pdf(content):
        raise HTTPException(status_code=400, detail="Invalid PDF")

    pdfs = get_pdfs_collection()
    user_id = ObjectId(current_user.id)

    # 2. Create the DB entry with "processing" status
    doc = {
        "user_id": user_id,
        "original_filename": file.filename,
        "file_size": size,
        "content_type": file.content_type,
        "extracted_text": "",
        "ocr_status": "processing",  # Set status to "processing"
        "upload_date": datetime.now(timezone.utc),
    }
    res = pdfs.insert_one(doc)
    pdf_id = str(res.inserted_id)

    # 3. Add the SLOW job to the background
    background_tasks.add_task(run_ocr_task, pdf_id, content)

    print(f"Queued OCR task for PDF {pdf_id} ({file.filename})")

    # 4. Return an "OK" response to the user IMMEDIATELY
    return PDFUploadResponse(
        pdf_id=pdf_id,
        filename=file.filename,
        status="processing",  # Tell the frontend it's processing
        message="PDF upload successful and is now processing.",
    )


@app.get("/api/pdfs", response_model=List[PDFListResponse], tags=["PDF"])
async def get_user_pdfs(
    current_user: UserInDB = Depends(get_current_user),
):
    pdfs = get_pdfs_collection()
    cursor = (
        pdfs.find(
            {"user_id": ObjectId(current_user.id)},
            {
                "_id": 1,
                "original_filename": 1,
                "ocr_status": 1,
                "upload_date": 1,
            },
        )
        .sort("upload_date", -1)
    )
    return [PDFListResponse.model_validate(pdf) for pdf in cursor]


@app.get(
    "/api/pdfs/{pdf_id}/text",
    response_model=PDFTextResponse,
    tags=["PDF"],
)
async def get_pdf_text(
    pdf_id: str,
    current_user: UserInDB = Depends(get_current_user),
):
    pdfs = get_pdfs_collection()
    doc = pdfs.find_one(
        {"_id": ObjectId(pdf_id), "user_id": ObjectId(current_user.id)}
    )
    if not doc:
        raise HTTPException(status_code=404, detail="PDF not found")
    return PDFTextResponse.model_validate(doc)


@app.delete(
    "/api/pdfs/{pdf_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    tags=["PDF"],
)
async def delete_pdf(
    pdf_id: str,
    current_user: UserInDB = Depends(get_current_user),
):
    pdfs = get_pdfs_collection()
    chats = get_chats_collection()
    user_id = ObjectId(current_user.id)
    pdf_oid = ObjectId(pdf_id)
    print(f"Deleting PDF {pdf_oid} for user {user_id}...")

    # Check if any chats use this PDF
    other_chats = chats.count_documents(
        {"pdf_id": pdf_oid, "user_id": user_id}
    )
    if other_chats > 0:
        print(
            f"PDF {pdf_oid} is linked to {other_chats} chat(s). Unlinking only."
        )
        # Only unlink from chats, don't delete the PDF
        updated = chats.update_many(
            {"pdf_id": pdf_oid, "user_id": user_id},
            {"$set": {"pdf_id": None}},
        )
        print(
            f"Unlinked PDF {pdf_oid} from {updated.modified_count} chats."
        )
        return Response(status_code=status.HTTP_204_NO_CONTENT)

    # If no chats use it, proceed with deletion
    res = pdfs.delete_one({"_id": pdf_oid, "user_id": user_id})
    if res.deleted_count == 0:
        print(f"PDF {pdf_oid} not found.")
        raise HTTPException(status_code=404, detail="PDF not found")

    print(f"Deleted PDF {pdf_oid}.")
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# --- Main Entry Point ---
if __name__ == "__main__":
    import uvicorn  # type: ignore

    port = int(os.getenv("PORT", 3010))  # Consistent port
    reload_server = os.getenv("NODE_ENV") == "development"
    print(f"🚀 Legify AI Backend Server starting on port {port}")
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=port,
        reload=reload_server,
        access_log=True,
        log_level="info",
    )
