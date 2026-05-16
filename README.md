# Legify AI - Legal Assistant Chat Application

A modern full-stack legal AI chat application specialized in Indian law, built with React, TypeScript, and Python FastAPI, powered by Google Gemini AI.

<div align="center">

![Legify AI](LEGIFYAI.png)

[![React](https://img.shields.io/badge/React-18.3.1-blue.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5.3-blue.svg)](https://www.typescriptlang.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-latest-green.svg)](https://fastapi.tiangolo.com/)
[![Python](https://img.shields.io/badge/Python-3.8+-green.svg)](https://www.python.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4.1-purple.svg)](https://vitejs.dev/)

**🌐 Live Application: [https://legifyai.vercel.app](https://legifyai.vercel.app)**

</div>

---

## 🌟 Live Deployment

### 🚀 **Production URLs**
- **Frontend (Vercel):** [https://legifyai.vercel.app](https://legifyai.vercel.app)
- **Backend API (Railway):** [https://backend-production-d232.up.railway.app](https://backend-production-d232.up.railway.app)
- **API Health Check:** [https://backend-production-d232.up.railway.app/health](https://backend-production-d232.up.railway.app/health)

### ✅ **Deployment Status**
- ✅ **Frontend:** Deployed on Vercel with automatic builds from main branch
- ✅ **Backend:** Deployed on Railway with Docker containerization
- ✅ **Database:** MongoDB Atlas cloud database
- ✅ **CORS:** Fully configured for cross-origin requests
- ✅ **SSL/HTTPS:** Secured with SSL certificates on both platforms

---

## 🚀 Features

- **🤖 AI-Powered Legal Assistance:** Specialized in Indian law using Google Gemini 1.5 Pro model
- **🔒 Secure User Authentication:** Complete registration and login system with JWT-based sessions
- **💾 Persistent Chat History:** All conversations saved to MongoDB Atlas database
- **💬 Real-time Chat Interface:** Dynamic and responsive UI with modern design
- **🛡️ Secure & Robust Backend:** FastAPI with CORS protection and rate limiting
- **🌙 Dark/Light Theme Support:** Modern UI with seamless theme switching
- **📱 Responsive Design:** Fully functional on desktop, tablet, and mobile devices
- **🎨 Modern UI/UX:** Beautiful glassmorphism design with animated backgrounds
- **👤 User Profile Management:** Complete profile customization and settings
- **🔐 Password Management:** Secure password changes and account management

---

## 🏗️ Architecture

### Frontend Stack
- **React 18.3.1** with **TypeScript** for type-safe development
- **Vite** for fast development and optimized builds
- **Tailwind CSS** for responsive styling and animations
- **shadcn/ui** for beautiful, accessible UI components
- **React Router** for client-side routing
- **React Context** for state management (Auth, Chat, Theme)

### Backend Stack
- **Python 3.8+** with **FastAPI** for high-performance API
- **MongoDB Atlas** for cloud database storage
- **Google Gemini AI** for intelligent legal assistance
- **JWT Authentication** for secure user sessions
- **Password Hashing** with bcrypt for security

### UI/UX Features
- **Glassmorphism Design:** Modern card-based layouts with backdrop blur effects
- **Animated Backgrounds:** Dynamic blob animations across all pages
- **Responsive Grid Layouts:** Optimized for all screen sizes
- **Theme System:** Dark/light mode with smooth transitions
- **Interactive Components:** Hover effects and smooth animations

---

## ⚡ Quick Start

### 📦 Automated Setup (Recommended)

```bash
# Clone the repository
git clone https://github.com/VAMPIR4894/Legify_AI-Complete-.git
cd Legify_AI-Complete-

# Install all dependencies and setup environment
./build.sh

# Start development servers
./run.sh
```

The build script will:
- ✅ Check system requirements (Python 3.8+, Node.js 18+)
- ✅ Create Python virtual environment
- ✅ Install all Python dependencies
- ✅ Install frontend dependencies (npm/bun support)
- ✅ Setup `.env` file from template
- ✅ Verify successful installation

The run script will:
- ✅ Start FastAPI backend server (port 3001)
- ✅ Start React frontend server (port 8080)
- ✅ Provide comprehensive server information
- ✅ Handle graceful shutdown with Ctrl+C

### 🛠️ Manual Setup

#### Prerequisites
- **Python 3.8+** with pip
- **Node.js 18+** with npm
- **MongoDB Atlas** account
- **Google Gemini API** key

#### Backend Setup

```bash
cd server

# Create and activate virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Setup environment variables
cp env.example .env
# Edit .env with your API keys (see configuration section below)

# Start backend server
python main.py
```

#### Frontend Setup

```bash
# Install dependencies
npm install
# or if you have bun: bun install

# Start development server
npm run dev
# or if you have bun: bun run dev
```

---

## 🔑 Configuration

### Environment Variables

Create `server/.env` from `server/env.example` and configure:

```env
# Server Configuration
PORT=3001
NODE_ENV=development

# Gemini API Configuration
GEMINI_API_KEY=your_gemini_api_key_here

# Database Configuration
MONGO_URI=your_mongodb_atlas_connection_string

# JWT Configuration
SECRET_KEY=your_jwt_secret_key_here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# Security
CORS_ORIGIN=http://localhost:8080
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Getting API Keys

1. **Google Gemini API Key:**
   - Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Create a new API key
   - Add it to `GEMINI_API_KEY` in your `.env` file

2. **MongoDB Atlas:**
   - Create account at [MongoDB Atlas](https://www.mongodb.com/atlas)
   - Create a new cluster
   - Get connection string and add to `MONGO_URI`

3. **JWT Secret Key:**
   - Generate a secure secret key:
   ```bash
   python -c "import secrets; print(secrets.token_hex(32))"
   ```

---

## 🗂️ Project Structure

```
Legify_AI-Complete/
├── 📁 src/                        # Frontend React application
│   ├── 📁 components/              # Reusable UI components
│   │   ├── ChatInput.tsx           # Chat message input component
│   │   ├── ChatWindow.tsx          # Main chat interface
│   │   ├── Navbar.tsx              # Navigation bar
│   │   ├── Sidebar.tsx             # Navigation sidebar
│   │   ├── ProtectedRoute.tsx      # Route protection
│   │   ├── EditProfileModal.tsx    # Profile editing modal
│   │   ├── ChangePasswordModal.tsx # Password change modal
│   │   ├── ThemeToggle.tsx         # Theme switcher
│   │   └── 📁 ui/                  # shadcn/ui components
│   ├── 📁 contexts/                # React Context providers
│   │   ├── AuthContext.tsx         # Authentication state
│   │   ├── ChatContext.tsx         # Chat state management
│   │   └── ThemeContext.tsx        # Theme state
│   ├── 📁 pages/                   # Application pages
│   │   ├── LandingPage.tsx         # Home/landing page
│   │   ├── AuthPage.tsx            # Login/register page
│   │   ├── ChatPage.tsx            # Main chat interface
│   │   ├── ProfilePage.tsx         # User profile page
│   │   └── NotFound.tsx            # 404 error page
│   ├── 📁 services/                # API services
│   │   └── geminiService.ts        # Gemini AI integration
│   ├── 📁 hooks/                   # Custom React hooks
│   ├── 📁 lib/                     # Utility functions
│   └── 📁 assets/                  # Static assets
├── 📁 server/                      # Backend FastAPI application
│   ├── main.py                     # Main FastAPI application
│   ├── requirements.txt            # Python dependencies
│   ├── env.example                 # Environment variables template
│   └── README.md                   # Backend documentation
├── 📁 public/                      # Static files
│   ├── LEGIFYAI.png                # Application logo/favicon
│   └── robots.txt                  # SEO configuration
├── build.sh                        # Dependency installation script
├── run.sh                          # Development server runner
├── package.json                    # Frontend dependencies
├── vite.config.ts                  # Vite configuration
├── tailwind.config.ts              # Tailwind CSS configuration
└── README.md                       # Project documentation
```

---

## 🔌 API Endpoints

### **Base URLs**
- **Production API:** `https://backend-production-d232.up.railway.app`
- **Development API:** `http://localhost:3001`

### **API Configuration**
```typescript
// src/config/api.ts
const getApiUrl = (): string => {
  if (import.meta.env.DEV) {
    return 'http://localhost:3001';  // Development
  }
  return 'https://backend-production-d232.up.railway.app';  // Production
};
```

### Authentication
- **POST** `/api/auth/register` - Create new user account
- **POST** `/api/auth/token` - User login and JWT token generation

### User Management
- **GET** `/api/users/me` - Get current user profile
- **PATCH** `/api/users/me` - Update user profile
- **POST** `/api/users/change-password` - Change user password

### Chat System
- **POST** `/api/chats` - Create new chat session
- **GET** `/api/chats` - Get all user chat sessions
- **GET** `/api/chats/{chat_id}/messages` - Get chat messages
- **POST** `/api/chats/{chat_id}/messages` - Send message and get AI response
- **DELETE** `/api/chats/{chat_id}` - Delete chat session

### System
- **GET** `/health` - Server health check
- **GET** `/docs` - Interactive API documentation (Swagger UI)

---

## 🛠️ Available Scripts

### Root Directory

```bash
# Setup and Dependencies
./build.sh              # Install all dependencies and setup environment
./build.sh --help       # Show build script help

# Development
./run.sh                # Start both frontend and backend servers
./run.sh --build        # Run build script then start servers
./run.sh --help         # Show run script help
```

### Frontend (React)

```bash
npm run dev             # Start development server (port 8080)
npm run build           # Build for production
npm run build:dev       # Build for development
npm run preview         # Preview production build
npm run lint            # Run ESLint
```

### Backend (Python)

```bash
cd server
source venv/bin/activate
python main.py          # Start FastAPI server (port 3001)
pip install -r requirements.txt  # Install dependencies
```

---

## 🌐 Development URLs

- **Frontend Application:** http://localhost:8080
- **Backend API:** http://localhost:3001
- **API Documentation:** http://localhost:3001/docs
- **Health Check:** http://localhost:3001/health

---

## 🔒 Security Features

- **JWT Authentication** with secure token management
- **Password Hashing** using bcrypt
- **Rate Limiting** to prevent API abuse
- **CORS Configuration** for secure cross-origin requests
- **Input Validation** with Pydantic models
- **Error Handling** without exposing sensitive information
- **Environment Variables** for secure configuration

---

## 🎨 UI/UX Features

- **Modern Glassmorphism Design** with backdrop blur effects
- **Animated Blob Backgrounds** with CSS keyframes
- **Responsive Grid Layouts** optimized for all devices
- **Dark/Light Theme Support** with smooth transitions
- **Interactive Hover Effects** and smooth animations
- **Card-based Layouts** for consistent design language
- **Gradient Text Effects** for enhanced visual appeal
- **Mobile-first Responsive Design** using Tailwind CSS

---

## 🚀 Deployment

### 🌐 **Production Deployment**

The application is currently deployed and running on:

#### **Frontend (Vercel)**
- **URL:** [https://legifyai.vercel.app](https://legifyai.vercel.app)
- **Platform:** Vercel
- **Build:** Automated builds from main branch
- **Features:** 
  - Automatic deployments on git push
  - CDN distribution
  - SSL/HTTPS enabled
  - Custom domain support

#### **Backend (Railway)**
- **URL:** [https://backend-production-d232.up.railway.app](https://backend-production-d232.up.railway.app)
- **Platform:** Railway
- **Container:** Docker-based deployment
- **Features:**
  - Environment variables configured
  - Automatic scaling
  - SSL/HTTPS enabled
  - Health monitoring at `/health`

#### **Database (MongoDB Atlas)**
- **Platform:** MongoDB Atlas Cloud
- **Features:** 
  - Fully managed database
  - Automatic backups
  - Global cloud infrastructure
  - Advanced security

### 📋 **Deployment Configuration**

#### **Environment Variables (Production)**
```bash
# Backend (Railway)
NODE_ENV=production
GOOGLE_API_KEY=***
MONGO_URI=mongodb+srv://***
SECRET_KEY=***
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

#### **CORS Configuration**
```python
# Configured for production domains
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### 🛠️ **Deploy Your Own Instance**

#### **Deploy Frontend to Vercel**
```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy
vercel --prod

# Set custom domain
vercel alias <deployment-url> your-domain.vercel.app
```

#### **Deploy Backend to Railway**
```bash
# Install Railway CLI
npm i -g @railway/cli

# Login to Railway
railway login

# Create new project
railway init

# Set environment variables
railway variables --set "NODE_ENV=production"
railway variables --set "GOOGLE_API_KEY=your_key"
railway variables --set "MONGO_URI=your_mongodb_uri"
railway variables --set "SECRET_KEY=your_secret_key"

# Deploy
railway up
```

### 🔧 **Alternative Deployment Options**

#### **Frontend Deployment Platforms**
- **Vercel** ✅ (Current)
- **Netlify**
- **GitHub Pages**
- **Firebase Hosting**

#### **Backend Deployment Platforms**  
- **Railway** ✅ (Current)
- **Heroku**
- **DigitalOcean App Platform**
- **AWS/Google Cloud/Azure**

---

## 🧑‍💻 Development

### Code Structure
- **Frontend:** Component-based architecture with TypeScript
- **Backend:** RESTful API with FastAPI and async/await
- **Database:** MongoDB with structured collections
- **Styling:** Tailwind CSS with custom components

### Adding New Features
1. Frontend components go in `src/components/`
2. New pages go in `src/pages/`
3. API endpoints go in `server/main.py`
4. Update TypeScript types as needed

---

## 📝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes and test thoroughly
4. Update documentation if needed
5. Submit a pull request

---

## 📄 License

MIT License - see LICENSE file for details.

---

## 👥 Team

**Legify AI Development Team:**
- **Aditya CP** - Frontend Development & UI/UX Design
- **Ankit Arjunagi** - Full Stack Development & Architecture
- **Abhay Revankar** - Backend Development & API Design
- **Akash Anand** - AI/ML Integration & Optimization

---

## 📞 Support

For support, email [team@legifyai.com](mailto:team@legifyai.com) or create an issue in the repository.

---

<div align="center">

**Made with ❤️ by the Legify AI Team**

*Empowering legal professionals with AI-driven solutions*

</div>
