# 🌙 AI Bedtime Story Generator

A full-stack web application that uses AI to generate personalized, age-appropriate bedtime stories for children. Parents create child profiles, select themes and moral lessons, and watch as an AI creates unique stories tailored to their child.

## ✨ Features

- **🎨 Personalized Stories**: AI generates unique stories featuring the child's name, favorite characters, and settings
- **🎤 Read-Aloud Mode**: Built-in text-to-speech with sentence highlighting for an immersive experience
- **📚 Story Library**: Save and organize generated stories, search and filter by date, character, or moral
- **🔐 Multi-User Support**: Parent accounts with multiple child profiles
- **🎯 Age-Appropriate Content**: Vocabulary filtering based on child's age
- **📄 PDF Export**: Download stories as beautifully formatted storybooks
- **🔄 Multi-LLM Provider Support**: Automatic failover between Groq, OpenRouter, OpenAI, and Google Gemini
- **🎨 Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **🔒 Secure Authentication**: JWT-based auth with encrypted API key storage

## 🛠️ Tech Stack

### Backend
- **Python 3.11+** with **FastAPI** for the REST API
- **SQLAlchemy** ORM with **SQLite** database
- **JWT** authentication with **bcrypt** password hashing
- **Fernet encryption** for secure API key storage
- **Multiple LLM Providers**: Groq, OpenRouter, OpenAI, Google Gemini
- **ReportLab** for PDF generation

### Frontend
- **Next.js 16** (App Router) with **React 19**
- **TypeScript** for type safety
- **Tailwind CSS 4** for styling
- **shadcn/ui** components
- **Framer Motion** for animations
- **Zustand** for state management
- **Axios** for HTTP requests with JWT interceptors

## 📁 Project Structure

```
AI_Bedtime_Story_Generator/
├── backend/                          # FastAPI backend
│   ├── main.py                       # Application entry point
│   ├── database.py                   # SQLAlchemy setup & session management
│   ├── requirements.txt              # Python dependencies
│   ├── .env                          # Environment variables (create this)
│   ├── models/                       # SQLAlchemy ORM models
│   │   ├── user.py                   # User account model
│   │   ├── child_profile.py          # Child preferences & metadata
│   │   └── story.py                  # Generated story records
│   ├── schemas/                      # Pydantic request/response schemas
│   │   ├── user.py
│   │   ├── child_profile.py
│   │   ├── story.py
│   │   └── llm.py
│   ├── routers/                      # API endpoint handlers
│   │   ├── auth.py                   # Login/register endpoints
│   │   ├── children.py               # Child profile CRUD
│   │   ├── stories.py                # Story generation & retrieval
│   │   ├── export.py                 # PDF export endpoint
│   │   ├── settings.py               # User settings
│   │   └── admin.py                  # Admin utilities
│   └── services/                     # Business logic layer
│       ├── auth_service.py           # JWT, password hashing
│       ├── llm_service.py            # LLM provider abstraction
│       ├── groq_provider.py          # Groq API integration
│       ├── openrouter_provider.py    # OpenRouter API integration
│       ├── openai_provider.py        # OpenAI API integration
│       ├── gemini_provider.py        # Google Gemini API integration
│       ├── story_generation_service.py  # Story creation logic
│       ├── vocabulary_service.py     # Age-appropriate vocabulary filtering
│       ├── encryption_service.py     # Fernet encryption for API keys
│       └── pdf_export_service.py     # PDF generation
│
└── frontend/                         # Next.js frontend
    ├── src/
    │   ├── app/                      # Next.js App Router pages
    │   │   ├── layout.tsx            # Root layout
    │   │   ├── page.tsx              # Home page
    │   │   ├── (auth)/               # Auth layout group
    │   │   │   ├── login/page.tsx
    │   │   │   └── register/page.tsx
    │   │   ├── dashboard/            # Protected dashboard
    │   │   │   ├── layout.tsx
    │   │   │   ├── page.tsx
    │   │   │   ├── generate/page.tsx       # Story generation form
    │   │   │   ├── settings/page.tsx
    │   │   │   └── story/[id]/page.tsx     # Story viewer
    │   │   └── admin/                # Admin pages
    │   │       ├── page.tsx
    │   │       └── users/page.tsx
    │   ├── components/               # Reusable React components
    │   │   ├── StoryForm.tsx         # Story generation form
    │   │   ├── StoryBook.tsx         # Story reader with pagination
    │   │   ├── ReadAloudControls.tsx # TTS controls
    │   │   ├── ChildProfileForm.tsx  # Child setup form
    │   │   ├── ProviderSettings.tsx  # LLM provider config UI
    │   │   └── ui/                   # shadcn/ui components
    │   ├── hooks/                    # Custom React hooks
    │   │   ├── useAuth.ts            # Authentication hook
    │   │   ├── useStories.ts         # Stories API hook
    │   │   └── useReadAloud.ts       # Text-to-speech hook
    │   ├── lib/                      # Utilities
    │   │   ├── api.ts                # Axios instance with JWT interceptor
    │   │   ├── auth.ts               # Auth helpers
    │   │   ├── tts.ts                # Text-to-speech utilities
    │   │   └── utils.ts              # General utilities
    │   └── components.json           # shadcn/ui configuration
    ├── public/                       # Static assets
    ├── next.config.ts                # Next.js configuration
    ├── tsconfig.json                 # TypeScript configuration
    ├── tailwind.config.ts            # Tailwind CSS configuration
    └── package.json
```

## 🚀 Quick Start

### Prerequisites

- **Python 3.11+** (for backend)
- **Node.js 18+** and **npm** (for frontend)
- API keys for at least one LLM provider:
  - [Groq Cloud](https://console.groq.com/keys) (recommended for free tier)
  - [OpenRouter](https://openrouter.ai/keys)
  - [OpenAI](https://platform.openai.com/api-keys)
  - [Google Gemini](https://aistudio.google.com/app/apikeys)

### Backend Setup

1. **Navigate to the backend directory:**
   ```bash
   cd backend
   ```

2. **Create a Python virtual environment:**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Create a `.env` file in the `backend/` directory:**
   ```env
   SECRET_KEY=your-secret-key-here-min-32-chars
   ALGORITHM=HS256
   DATABASE_URL=sqlite:///./bedtime_stories.db
   FERNET_KEY=your-fernet-key-here

   # API Keys (at least one required)
   GROQ_API_KEY=your-groq-key
   OPENROUTER_API_KEY=your-openrouter-key
   OPENAI_API_KEY=your-openai-key
   GEMINI_API_KEY=your-gemini-key
   ```

   **Generate secure keys:**
   ```bash
   # Generate SECRET_KEY (32+ characters)
   python -c "import secrets; print(secrets.token_urlsafe(32))"

   # Generate FERNET_KEY
   python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"
   ```

5. **Run the backend server:**
   ```bash
   uvicorn main:app --reload
   ```
   The API will be available at `http://localhost:8000`
   - Interactive API docs: `http://localhost:8000/docs`
   - Alternative docs: `http://localhost:8000/redoc`

### Frontend Setup

1. **Navigate to the frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create a `.env.local` file** (if needed for API base URL):
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8000
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   The application will be available at `http://localhost:3000`

## 📖 Usage Guide

### For Parents

1. **Sign Up**: Create an account with your email and password
2. **Create a Child Profile**: 
   - Enter child's name, age, and date of birth
   - Select favorite characters and settings (optional)
3. **Generate a Story**:
   - Pick a theme, moral lesson, and special instructions
   - Choose an LLM provider (optional, defaults to best available)
   - Click "Generate Story"
4. **Read the Story**:
   - Use the storybook viewer with page navigation
   - Click the 🔊 button for read-aloud mode
   - Save stories to your library
5. **Export Stories**: 
   - Download stories as PDF for offline reading

### For Developers

#### Adding a New LLM Provider

1. Create a new provider class in `backend/services/`:
   ```python
   from services.llm_service import LLMProvider
   
   class MyProviderLLM(LLMProvider):
       def __init__(self, api_key: str):
           self.api_key = api_key
       
       async def generate_story(self, prompt: str) -> str:
           # Implementation here
           pass
   ```

2. Register it in `llm_service.py`:
   ```python
   # In get_available_providers()
   if os.getenv("MY_PROVIDER_API_KEY"):
       providers.append(MyProviderLLM(api_key))
   ```

#### API Endpoints Overview

**Authentication:**
- `POST /api/auth/register` - Create a new account
- `POST /api/auth/login` - Get JWT token
- `POST /api/auth/refresh` - Refresh expired token

**Child Profiles:**
- `GET /api/children` - List all child profiles
- `POST /api/children` - Create new child profile
- `PUT /api/children/{id}` - Update child profile
- `DELETE /api/children/{id}` - Delete child profile

**Stories:**
- `POST /api/stories/generate` - Generate a new story
- `GET /api/stories` - List generated stories
- `GET /api/stories/{id}` - Get specific story
- `DELETE /api/stories/{id}` - Delete story

**Export:**
- `GET /api/export/story/{id}/pdf` - Download story as PDF

Full API documentation available at `http://localhost:8000/docs`

## 🔐 Security Features

- **JWT Authentication**: Stateless token-based auth with refresh tokens
- **Password Security**: bcrypt hashing with automatic salt
- **API Key Encryption**: All provider API keys encrypted with Fernet before storage
- **CORS Configuration**: Properly configured for frontend origin
- **Role-Based Access**: Parent vs. Admin authorization
- **Input Validation**: Pydantic schemas validate all requests

## 📚 LLM Provider Details

| Provider | Free Tier | Recommended Model | Speed |
|----------|-----------|-------------------|-------|
| **Groq** | Yes (5,000 requests/day) | `llama-3.3-70b-versatile` | ⚡ Fastest |
| **OpenRouter** | Yes (free models available) | `meta-llama/llama-3-70b-instruct:free` | 🚀 Fast |
| **OpenAI** | No (credit required) | `gpt-4o-mini` | 🔄 Moderate |
| **Gemini** | Yes (limited) | `gemini-1.5-flash` | 🔄 Moderate |

The system automatically:
- Tries providers in order of availability
- Falls back to next provider on failure
- Retries once on rate limit (429) errors
- Encrypts and stores all API keys securely

## 🧪 Testing

### Backend
```bash
cd backend
# Run tests (if available)
pytest
```

### Frontend
```bash
cd frontend
# Run linting
npm run lint

# Build for production
npm run build
```

## 📦 Building for Production

### Backend
```bash
cd backend
pip install -r requirements.txt
# Use a production ASGI server like gunicorn with uvicorn
gunicorn -w 4 -k uvicorn.workers.UvicornWorker main:app
```

### Frontend
```bash
cd frontend
npm run build
npm start
```

## 📄 License

[Add your license here]

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📞 Support

For issues, questions, or suggestions, please open an issue on the repository or contact the development team.

---

**Built with ❤️ for bedtime stories and peaceful sleep** 🌙✨
