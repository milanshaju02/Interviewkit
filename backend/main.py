import os
from dotenv import load_dotenv

load_dotenv()
os.environ.setdefault("CREWAI_TRACING_ENABLED", "false")

# Groq rejects CrewAI's "cache_breakpoint" flag, so turn it off.
try:
    import crewai.llms.cache as _crewai_cache
    _crewai_cache.mark_cache_breakpoint = lambda message: message
except Exception:
    pass

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="InterviewKit API")

# In production set FRONTEND_URL to your Vercel URL to lock this down.
origins = [o.strip() for o in os.getenv("FRONTEND_URL", "*").split(",")]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {"message": "InterviewKit API is running"}


from routes.upload import router as upload_router
from routes.interview import router as interview_router
from routes.report import router as report_router

app.include_router(upload_router)
app.include_router(interview_router)
app.include_router(report_router)
