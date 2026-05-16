# Legify AI Frontend: Architecture & Integration Summary

## Overview
The Legify AI frontend is a modern React (TypeScript) single-page application that provides a seamless user experience for legal chat, document upload, and AI-powered analysis. It is styled with Tailwind CSS, uses Vite for fast builds, and is deployed on Vercel.

---

## Key Components & Their Roles

### 1. **App Entry & Routing**
- **Index.tsx**: Main entry point, sets up React Router and context providers.
- **Routing**: Handles navigation between landing, auth, chat, and profile pages.

### 2. **Authentication & User Management**
- **AuthContext**: Manages login, registration, JWT token, and user state.
- **AuthPage**: Login/register UI, calls AuthContext for backend auth.
- **ProfilePage**: Displays and edits user info, change password, delete account.

### 3. **Chat System**
- **ChatContext**: Manages chat sessions, messages, and API calls.
- **ChatPage**: Main chat interface, renders Sidebar, ChatWindow, and ChatInput.
- **Sidebar**: Lists chats, allows new chat creation and navigation.
- **ChatWindow**: Displays chat messages, PDF/file attachments, and AI/user bubbles.
- **ChatInput**: Message input, file upload, send button; calls sendMessage in ChatContext.

### 4. **PDF Upload & Viewing**
- **ChatInput**: Handles PDF file selection and upload.
- **ChatWindow**: Renders PDF/file attachments as clickable/viewable elements in chat.
- **PDFs are sent to backend for OCR and analysis, but only a clean attachment is shown to the user.**

### 5. **Theme & UI**
- **ThemeContext**: Manages light/dark mode.
- **ThemeToggle/CompactThemeToggle**: UI controls for theme switching.
- **Tailwind CSS**: Utility-first styling for all components.
- **UI Components**: Card, Button, Badge, Avatar, etc. for consistent design.

### 6. **Notifications & Feedback**
- **useToast**: Custom hook for toast notifications (success, error, info).

### 7. **API & Service Layer**
- **API calls**: All backend communication uses fetch with JWT for auth.
- **geminiService**: (If used) Handles direct calls to Gemini AI API.
- **api.ts**: Centralizes API endpoint configuration.

### 8. **Deployment**
- **Vercel**: CI/CD and hosting for the frontend.

---

## How Components Connect
- **User Authenticates** → AuthContext stores token/user, used for all API calls.
- **User Navigates** → React Router switches between pages.
- **User Sends Message or Uploads PDF** → ChatInput calls sendMessage, which POSTs to backend, receives AI response, updates ChatWindow.
- **PDF Upload** → File is sent to backend, only a clean attachment is shown in chat.
- **All API calls**: Use JWT for authentication, interact with FastAPI backend.
- **Theme and UI state**: Managed by ThemeContext and custom hooks.

---

## Summary Table
| Component         | Technology         | Role/Connection                |
|-------------------|-------------------|-------------------------------|
| App Entry/Routing | React Router, Vite| SPA entry, navigation         |
| Auth              | AuthContext, fetch| Login, register, JWT, user    |
| Chat/Message      | ChatContext, fetch| Chat sessions, messages, PDF  |
| PDF Upload/View   | ChatInput, ChatWindow | File upload, attachment UI |
| Theme/UI          | ThemeContext, Tailwind | Light/dark mode, styling |
| Notifications     | useToast          | Toast feedback                |
| API Layer         | fetch, api.ts     | Backend communication         |
| Deployment        | Vercel            | Hosting, CI/CD                |

---

## What the Frontend Enables
- Secure login, registration, and user profile management
- Persistent, user-specific chat and document history
- Seamless PDF upload and clean attachment display in chat
- AI-powered legal document analysis and Q&A
- Responsive, modern UI with light/dark mode
- Fast, scalable deployment on Vercel

---

For more details, see the code in the `src/` directory and the context/component files.
