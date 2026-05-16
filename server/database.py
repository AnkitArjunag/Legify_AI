import os
import gridfs
from pymongo import MongoClient
from pymongo.collection import Collection

# Load MongoDB URI from environment variables
MONGO_URI = os.getenv("MONGO_URI")

if not MONGO_URI:
    raise Exception("MONGO_URI not found in environment variables")

# Establish a connection to the MongoDB server
try:
    client = MongoClient(MONGO_URI)
    db = client.get_database() # DB name is in the URI
    
    # Initialize GridFS for file storage
    fs = gridfs.GridFS(db)
    
    # Ping the server to confirm a successful connection
    client.admin.command('ping')
    print("✅ Successfully connected to MongoDB.")
    
except Exception as e:
    print(f"❌ Failed to connect to MongoDB: {e}")
    client = None
    db = None
    fs = None

def get_users_collection() -> Collection | None:
    """Returns the 'users' collection object from the database."""
    if db is not None: # <-- This line is corrected
        return db.users
    return None

def get_chats_collection() -> Collection | None:
    """Returns the 'chats' collection object."""
    if db is not None: # <-- This line is corrected for Phase 2
        return db.chats
    return None

def get_messages_collection() -> Collection | None:
    """Returns the 'messages' collection object."""
    if db is not None: # <-- This line is corrected for Phase 2
        return db.messages
    return None

def get_pdfs_collection() -> Collection | None:
    """Returns the 'pdfs' collection object."""
    if db is not None:
        return db.pdfs
    return None

def get_gridfs():
    """Returns the GridFS instance for file storage."""
    return fs