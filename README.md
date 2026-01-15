# AI Chat Application

A modern, full-stack AI chat application built with **FastAPI** (Python) and **React** (TypeScript). Features real-time streaming responses, conversation history, and a beautiful ChatGPT-like interface.

![AI Chat Demo](https://via.placeholder.com/800x400?text=AI+Chat+Application)

## Features

- 🤖 **OpenAI Integration** - Powered by GPT-3.5/GPT-4
- ⚡ **Real-time Streaming** - See AI responses as they're generated
- 💬 **Conversation History** - Persistent chat history with SQLite
- 🎨 **Modern UI** - Clean, responsive design with Tailwind CSS
- 🌙 **Dark Mode Support** - Easy on the eyes
- 📱 **Mobile Responsive** - Works on all devices

## Tech Stack

### Backend
- **FastAPI** - Modern, fast Python web framework
- **OpenAI API** - GPT models for AI responses
- **SQLAlchemy** - Async ORM for database operations
- **SQLite** - Lightweight database for conversation storage
- **Pydantic** - Data validation and settings management

### Frontend
- **React 18** - UI library with hooks
- **TypeScript** - Type-safe JavaScript
- **Vite** - Fast build tool
- **Tailwind CSS** - Utility-first styling
- **React Markdown** - Render markdown responses

## Getting Started

### Prerequisites

- Python 3.10+
- Node.js 18+
- OpenAI API Key

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env and add your OPENAI_API_KEY

# Run the server
uvicorn app.main:app --reload --port 8000
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env

# Run development server
npm run dev
```

## API Endpoints

### Conversations

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/conversations/` | List all conversations |
| GET | `/api/conversations/{id}` | Get conversation with messages |
| POST | `/api/conversations/` | Create new conversation |
| DELETE | `/api/conversations/{id}` | Delete conversation |
| PATCH | `/api/conversations/{id}` | Update conversation title |

### Chat

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/chat/` | Send message (non-streaming) |
| POST | `/api/chat/stream` | Send message (streaming) |

## Project Structure

```
AIChat/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py          # FastAPI application
│   │   ├── config.py        # Settings & configuration
│   │   ├── database.py      # Database setup
│   │   ├── models.py        # SQLAlchemy models
│   │   ├── schemas.py       # Pydantic schemas
│   │   ├── routers/
│   │   │   ├── chat.py      # Chat endpoints
│   │   │   └── conversations.py
│   │   └── services/
│   │       └── openai_service.py
│   ├── requirements.txt
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── ChatInput.tsx
    │   │   ├── ChatMessage.tsx
    │   │   ├── Sidebar.tsx
    │   │   └── WelcomeScreen.tsx
    │   ├── services/
    │   │   └── api.ts
    │   ├── types/
    │   │   └── index.ts
    │   ├── App.tsx
    │   └── main.tsx
    ├── package.json
    └── .env.example
```

## Screenshots

### Welcome Screen
Clean landing page with example prompts to get started.

### Chat Interface
Real-time streaming responses with markdown rendering.

### Conversation History
Sidebar with all your previous conversations.

## License

MIT License - feel free to use this project for learning or building your own AI applications.

## Author

**Vivek Shukla** - Full Stack Developer

---

Built with ❤️ using FastAPI and React
