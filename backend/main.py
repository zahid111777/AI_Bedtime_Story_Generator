from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from routers import auth, children, stories, export, settings, admin

# Create all tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI Bedtime Story Generator",
    description="Personalized AI-powered bedtime stories for children",
    version="1.0.0",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001", "http://localhost:3002"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(children.router)
app.include_router(stories.router)
app.include_router(export.router)
app.include_router(settings.router)
app.include_router(admin.router)


@app.get("/")
def root():
    return {"message": "AI Bedtime Story Generator API", "version": "1.0.0"}


@app.get("/health")
def health():
    return {"status": "healthy"}
