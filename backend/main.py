import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()
os.environ["CREWAI_DISABLE_CACHE"] = "true"
os.environ["LITELLM_CACHE"] = "false"

app = FastAPI(title="InterviewKit API")

# Create FastAPI app
app = FastAPI(title="InterviewKit API")

# Allow frontend to talk to backend
# CORS = Cross Origin Resource Sharing
# Without this, browser blocks JS from calling your API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"]
)

# Test route — just to check server is running
@app.get("/")
def home():
    return {"message": "InterviewKit API is running"}

# Import and include all routes
from routes.upload import router as upload_router
from routes.interview import router as interview_router
from routes.report import router as report_router

app.include_router(upload_router)
app.include_router(interview_router)
app.include_router(report_router)