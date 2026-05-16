# Legify AI Frontend: Function-by-Function Summary

This document summarizes the main functions, components, and their connections in the Legify AI frontend (React/TypeScript).

---

## Context Providers

### AuthContext.tsx
- **AuthProvider**: Manages authentication state, user info, and token.
- **fetchUser**: Fetches user profile from backend using JWT.
- **login**: Authenticates user, stores token, fetches user data.
- **register**: Registers new user via backend.
- **logout**: Clears token and user state.

### ChatContext.tsx
- **ChatProvider**: Manages chat state, current chat, and messages.
- **fetchChats**: Loads all user chats from backend.
- **createNewChat**: Creates a new chat session.
- **selectChat**: Loads messages for a selected chat.
- **sendMessage**: Sends a message (and optional PDF) to backend, handles AI response.
- **deleteCurrentChat / deleteChat / deleteAllChats**: Chat deletion logic.

### ThemeContext.tsx
- **ThemeProvider**: Manages light/dark theme state.
- **toggleTheme**: Switches between light and dark mode.
- **useTheme**: Custom hook to access theme context.

---

## Hooks
- **useAuth**: Custom hook for authentication context.
- **useChat**: Custom hook for chat context.
- **useToast**: Custom hook for toast notifications.
- **use-mobile**: Detects mobile device for responsive UI.

---

## Pages
- **LandingPage.tsx**: Home/landing page, feature highlights, team info.
- **AuthPage.tsx**: Login/register UI, handles form state and calls AuthContext.
- **ChatPage.tsx**: Main chat interface, renders Sidebar, ChatWindow, and ChatInput.
- **ProfilePage.tsx**: User profile, edit info, change password, delete account, theme toggle.
- **NotFound.tsx**: 404 page.
- **Index.tsx**: App entry point, sets up routing.

---

## Components
- **Navbar.tsx**: Top navigation bar, user menu, logout.
- **Sidebar.tsx**: Chat list, new chat, navigation.
- **ChatWindow.tsx**: Renders chat messages, AI/user bubbles, PDF/file attachments, timestamps.
- **ChatInput.tsx**: Message input, file upload, send button, handles sending messages and PDFs.
- **EditProfileModal.tsx**: Modal for editing user profile.
- **ChangePasswordModal.tsx**: Modal for changing password.
- **ProtectedRoute.tsx**: Route guard for authenticated pages.
- **ThemeToggle/CompactThemeToggle.tsx**: Theme switchers.
- **UI Components**: Button, Card, Badge, Avatar, etc. (in `components/ui/`)

---

## Services & Utilities
- **geminiService.ts**: Handles direct calls to Gemini AI API (if used on frontend).
- **api.ts**: API endpoint configuration.
- **utils.ts**: Utility functions (formatting, etc).

---

## How It All Connects
- **User logs in/registers**: AuthContext manages token, user state.
- **User navigates to chat**: ChatContext loads chats/messages, manages state.
- **User sends message or uploads PDF**: ChatInput calls sendMessage, which POSTs to backend, receives AI response, updates ChatWindow.
- **All API calls**: Use JWT for authentication, interact with FastAPI backend.
- **Theme and UI state**: Managed by ThemeContext and custom hooks.

---

For more details, see the code in the `src/` directory.
