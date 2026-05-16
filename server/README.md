# Legify AI Backend Server

A FastAPI-based backend server for the Legify AI chat application, providing legal assistance specialized in Indian law.

## Features

- **FastAPI Framework**: Modern, fast web framework for building APIs with Python
- **Gemini AI Integration**: Powered by Google's Gemini 2.5 Flash Preview model for legal assistance and OCR
- **Smart PDF OCR Processing**: Advanced parallel processing with intelligent rate limiting
  - Rolling window rate limiter respecting 10 RPM Gemini API limits
  - Concurrent processing with 3 workers for maximum throughput
  - Automatic retry logic with exponential backoff
  - Real-time progress tracking
  - Optimized for speed: ~8 minutes for 81-page documents
- **Authentication & Authorization**: JWT-based secure user authentication
- **MongoDB Integration**: Persistent storage for users, chats, and PDF documents
- **Rate Limiting**: Built-in rate limiting to prevent abuse
- **CORS Support**: Cross-origin resource sharing enabled
- **Security Middleware**: Trusted host and security headers
- **Health Check**: Endpoint for monitoring server status
- **Async Support**: Full async/await support for better performance

## Prerequisites

- Python 3.8 or higher
- pip (Python package installer)
- Poppler (for PDF processing)
  - macOS: `brew install poppler`
  - Ubuntu/Debian: `sudo apt-get install poppler-utils`
  - Windows: Download from [poppler releases](https://github.com/oschwartz10612/poppler-windows/releases)

## Installation

1. **Clone the repository** (if not already done):
   ```bash
   git clone <repository-url>
   cd legify-ai-chat/server
   ```

2. **Create a virtual environment** (recommended):
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up environment variables**:
   ```bash
   cp env.example .env
   ```
   
   Edit `.env` file with your configuration:
   ```env
   # Server Configuration
   PORT=3001

   # MongoDB Configuration
   MONGO_URI=your_mongodb_connection_string

   # Google Gemini API Configuration
   GOOGLE_API_KEY=your_gemini_api_key_here

   # JWT Configuration
   SECRET_KEY=your_secret_key_here
   ALGORITHM=HS256
   ACCESS_TOKEN_EXPIRE_MINUTES=30
   ```

## Running the Server

### Development Mode
```bash
python main.py
```

Or using uvicorn directly:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 3001
```

### Production Mode
```bash
uvicorn main:app --host 0.0.0.0 --port 3001
```

## API Endpoints

### Health Check
- **GET** `/health`
- Returns server status and timestamp

### Authentication
- **POST** `/auth/signup`
  - Register a new user
  - Request body: `{ "email": "user@example.com", "password": "password", "name": "Name" }`

- **POST** `/auth/login`
  - Login existing user
  - Request body: `{ "email": "user@example.com", "password": "password" }`
  - Returns JWT token

- **GET** `/auth/me`
  - Get current user profile (requires authentication)

- **PUT** `/auth/me`
  - Update user profile (requires authentication)
  - Request body: `{ "name": "New Name", "email": "new@example.com" }`

- **PUT** `/auth/change-password`
  - Change user password (requires authentication)
  - Request body: `{ "currentPassword": "old", "newPassword": "new" }`

### Chat Management
- **GET** `/chats`
  - Get all chats for authenticated user

- **POST** `/chats`
  - Create new chat
  - Request body: `{ "title": "Chat Title" }`

- **GET** `/chats/{chat_id}`
  - Get specific chat with messages

- **DELETE** `/chats/{chat_id}`
  - Delete a chat

- **PUT** `/chats/{chat_id}`
  - Update chat title
  - Request body: `{ "title": "New Title" }`

### Chat Interaction
- **POST** `/chats/{chat_id}/messages`
  - Send message to chat
  - Request body: `{ "content": "Your legal question" }`
  - Returns AI-generated response

### PDF OCR Processing
- **POST** `/upload-pdf`
  - Upload and process PDF document with OCR
  - Form data: `file` (PDF file)
  - Features:
    - Smart rate limiting (10 RPM Gemini API limit)
    - Parallel processing with 3 concurrent workers
    - Automatic retry logic with exponential backoff
    - Real-time progress tracking
    - Processing time: ~8 minutes for 81-page document
  - Returns: `{ "id": "pdf_id", "text": "extracted_text", "status": "completed" }`

- **GET** `/pdf/{pdf_id}`
  - Get processed PDF data and extracted text

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 3001 |
| `MONGO_URI` | MongoDB connection string | Required |
| `GOOGLE_API_KEY` | Google Gemini API key (10 RPM limit) | Required |
| `SECRET_KEY` | JWT secret key | Required |
| `ALGORITHM` | JWT algorithm | HS256 |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token expiration time | 30 |

## Dependencies

- **FastAPI**: Modern web framework
- **Uvicorn**: ASGI server
- **Motor**: Async MongoDB driver
- **PyMongo**: MongoDB driver
- **python-dotenv**: Environment variable management
- **pydantic**: Data validation
- **python-jose**: JWT token handling
- **passlib**: Password hashing
- **bcrypt**: Password hashing backend
- **python-multipart**: Form data parsing
- **pdf2image**: PDF to image conversion
- **Pillow**: Image processing
- **google-generativeai**: Google Gemini API client
- **pypdf**: PDF text extraction

## Development

The server includes:
- Automatic API documentation at `/docs` (Swagger UI)
- Interactive API docs at `/redoc`
- Hot reloading in development mode
- Comprehensive error handling
- Request/response validation

### PDF OCR Processing Details

The OCR system uses an advanced smart rate limiter that maximizes throughput while respecting Google Gemini API limits:

**Rate Limiting Strategy:**
- **10 RPM Limit**: Gemini API allows 10 requests per minute
- **Rolling Window**: Tracks requests in a 60-second rolling window (not fixed minute boundaries)
- **Smart Delays**: Only waits when necessary, no artificial delays
- **Continuous Processing**: Processes pages continuously at ~6 seconds per request

**Performance Optimization:**
- **Parallel Processing**: 3 concurrent workers process pages simultaneously
- **Retry Logic**: 3 automatic retries with exponential backoff (2s, 4s, 6s)
- **Image Optimization**: PDFs converted to 200 DPI images for faster processing
- **Real-time Tracking**: Live progress updates during processing

**Processing Times:**
- Small PDFs (1-10 pages): ~1 minute
- Medium PDFs (11-50 pages): ~3-5 minutes
- Large PDFs (51-100 pages): ~6-10 minutes
- Example: 81-page document processes in ~8 minutes

**Error Handling:**
- Automatic retry on transient errors (500, 503, 504)
- Rate limit detection and adaptive waiting
- Comprehensive error logging
- Graceful degradation on persistent failures

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Rate limiting to prevent abuse
- CORS configuration
- Trusted host middleware
- Input validation with Pydantic
- Error handling without exposing sensitive information
- Secure file upload handling

## Troubleshooting

1. **Port already in use**: Change the `PORT` in your `.env` file
2. **MongoDB connection errors**: Verify your `MONGO_URI` is correct and MongoDB is running
3. **Gemini API errors**: Verify your API key is correct and has proper permissions
4. **PDF processing fails**: 
   - Ensure Poppler is installed (`brew install poppler` on macOS)
   - Check that the PDF is not corrupted
   - Verify API key has sufficient quota (10 RPM, 250 RPD limits)
5. **Rate limiting during OCR**: 
   - Free tier: 250 requests per day limit
   - Paid tier recommended for production use
   - Processing pauses automatically when approaching limits
6. **Authentication issues**: Check JWT secret key and token expiration settings

## License

MIT License 