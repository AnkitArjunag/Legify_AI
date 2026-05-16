# Legify AI Backend: Function-by-Function Summary

This document summarizes the main functions, endpoints, and their connections in the Legify AI backend.

---

## main.py (FastAPI Entrypoint)

### Health & Utility
- **health_check**: Returns backend health status and timestamp.
- **test_cors**: Simple endpoint to test CORS configuration.

### Authentication & User Management
- **register_user / register_user_form**: Register a new user (JSON or form-data).
- **login_for_access_token**: Authenticates user, returns JWT.
- **get_current_user**: Dependency to extract user from JWT for protected endpoints.
- **read_users_me**: Returns current user profile.
- **update_user_details**: Update username or password.
- **change_password**: Change current user's password.
- **upload_profile_picture / get_profile_picture / delete_profile_picture**: Upload, retrieve, or delete user profile picture (stored in GridFS).
- **delete_user_account**: Delete user and all associated data.

### Chat & Messaging
- **create_chat**: Create a new chat session for the user.
- **get_user_chats**: List all user's chat sessions.
- **get_chat_messages**: Get all messages for a chat.
- **send_message_to_chat**: Add a user message, call AI, store and return AI response. Handles PDF context if present.
- **delete_chat / delete_all_user_chats**: Delete a chat or all chats for the user.

### AI Chat
- **ai_chat**: Direct chat with LegifyAI (Gemini model), with system prompt for legal expertise.

### PDF & OCR
- **upload_pdf**: Upload a PDF, run OCR, store extracted text and metadata in MongoDB.
- **get_user_pdfs**: List all PDFs uploaded by the user.
- **get_pdf_text**: Get extracted text for a specific PDF.
- **delete_pdf**: Delete a PDF document.
- **analyze_pdf_with_ai**: Send extracted PDF text (and optional user question) to Gemini for legal analysis.

---

## ocr_service.py (OCR Logic)
- **get_tesseract_path**: Auto-detects tesseract binary path.
- **OCRService class**: Main OCR logic.
  - **preprocess_image**: Preprocesses images for better OCR (grayscale, denoise, threshold).
  - **extract_text_from_pdf_bytes**: Converts PDF to images, runs OCR on each page, returns combined text.
  - **validate_pdf**: Checks if file is a valid PDF.
- **ocr_service**: Singleton instance used in main.py.

---

## auth.py (Authentication Helpers)
- **verify_password**: Checks plain password vs hashed.
- **get_password_hash**: Hashes a password.
- **create_access_token**: Creates JWT for user sessions.

---

## database.py (MongoDB Helpers)
- **get_users_collection / get_chats_collection / get_messages_collection / get_pdfs_collection**: Return MongoDB collection objects.
- **get_gridfs**: Returns GridFS instance for file storage.

---

## How It All Connects
- **Frontend** sends requests (with JWT) to backend endpoints.
- **User actions** (register, login, chat, upload PDF) call the relevant FastAPI endpoints.
- **PDF uploads** are processed by OCRService, text is stored in MongoDB.
- **Chat messages** (with or without PDF context) are sent to Gemini AI for legal analysis.
- **All data** (users, chats, messages, PDFs) is stored in MongoDB.
- **Profile pictures and files** are stored in GridFS.
- **AI responses** are returned to the frontend and stored in chat history.

---

For more details, see the code in the `server/` directory.
