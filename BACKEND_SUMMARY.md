# Legify AI Backend: Architecture & Integration Summary

## Overview
The Legify AI backend is a FastAPI-based Python service that powers the legal assistant features of the Legify AI platform. It provides authentication, chat management, PDF upload and OCR, AI-powered legal analysis, and persistent storage using MongoDB. The backend is containerized with Docker and deployed on Railway.

---

## Key Components & Their Roles

### 1. **FastAPI Application (`main.py`)
- Serves as the entry point for all backend logic and API endpoints.
- Handles routing for authentication, chat, PDF upload, OCR, and AI analysis.

### 2. **Authentication & User Management**
- JWT-based authentication using `python-jose` and `passlib`.
- Endpoints for user registration, login, and profile management.
- Secures all chat and document endpoints.

### 3. **Chat System**
- Each user can create, select, and delete chat sessions.
- Messages are stored per chat, with sender info and timestamps.
- Chat endpoints allow sending/receiving messages, which are relayed to the AI model.

### 4. **PDF Upload & OCR Service**
- Users can upload PDF documents via a dedicated endpoint.
- Uploaded PDFs are processed using `pdf2image` and `pytesseract` (Tesseract OCR) to extract text from each page.
- Extracted text is stored in MongoDB and used as context for AI analysis.

### 5. **AI Analysis (Gemini/Google Generative AI)**
- Extracted PDF text and user queries are sent to the Gemini model via the Google Generative AI SDK.
- The AI model returns legal insights, summaries, or answers, which are sent back to the frontend.

### 6. **MongoDB Integration**
- Stores user data, chat sessions, messages, PDF metadata, and extracted text.
- Enables persistent, user-specific history and document management.

### 7. **CORS & Security**
- CORS middleware allows secure cross-origin requests from the frontend (Vercel domain).
- All sensitive endpoints require valid JWT tokens.

### 8. **Dockerization & Deployment**
- Dockerfile installs all system and Python dependencies (including Tesseract and Poppler).
- Deployed on Railway for scalable, managed hosting.

---

## How Components Connect
- **User Authenticates** → Receives JWT → Used for all further requests.
- **User Sends Message or Uploads PDF** → Frontend calls backend API with JWT.
- **PDF Upload** → Backend extracts text, stores in DB, and uses as context for AI.
- **Chat Message** → Backend relays message (and PDF text if present) to AI model.
- **AI Response** → Sent back to frontend and stored in chat history.
- **All Data** (users, chats, PDFs, messages) is persisted in MongoDB.

---

## Frontend Integration
- The frontend (React/TypeScript, Vercel) communicates with the backend via REST API endpoints.
- All requests include JWT for authentication.
- PDF uploads are handled as multipart/form-data.
- Chat messages and AI responses are exchanged as JSON.
- The frontend displays chat, document, and AI analysis results in a user-friendly interface.

---

## Summary Table
| Component         | Technology         | Role/Connection                |
|-------------------|-------------------|-------------------------------|
| API Server        | FastAPI           | Main backend, all endpoints   |
| Auth              | python-jose, passlib | JWT, password hashing     |
| Chat/Message      | FastAPI, MongoDB  | Chat sessions, message store  |
| PDF/OCR           | pytesseract, pdf2image, Pillow | Extract text from PDFs |
| AI Model          | Google Generative AI SDK | Legal analysis, summaries |
| Database          | MongoDB           | Persistent storage            |
| Deployment        | Docker, Railway   | Containerized, cloud hosting  |
| Frontend Connect  | REST API, JWT     | Secure, stateless integration |

---

## What the Backend Enables
- Secure user authentication and session management
- Persistent, user-specific chat and document history
- Seamless PDF upload and OCR text extraction
- AI-powered legal document analysis and Q&A
- Scalable, cloud-native deployment

---

For more details, see the code in the `server/` directory and the API documentation in `main.py`.
