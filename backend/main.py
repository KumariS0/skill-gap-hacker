from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from routes import auth_routes, analysis_routes

# Create all tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Skill Gap Hacker API",
    description="AI-powered resume analysis and learning roadmap generator",
    version="1.0.0"
)

# CORS — allow frontend dev server and production URLs
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_routes.router)
app.include_router(analysis_routes.router)


@app.get("/")
def root():
    return {"message": "Skill Gap Hacker API is running 🚀"}
