import os
import uuid
import shutil
import tempfile
from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException
from services.auth import get_current_user
from services.resume_parser import parse_resume
from agents.resume_analyzer import analyze_resume
from agents.question_generator import generate_questions

router = APIRouter()

MAX_BYTES = 5 * 1024 * 1024  # 5 MB


@router.post("/api/upload")
async def upload_resume(
    file: UploadFile = File(...),
    role: str = Form(...),
    level: str = Form(...),
    user_id: str = Depends(get_current_user),
):
    ext = (file.filename or "").split(".")[-1].lower()
    if ext not in ("pdf", "docx"):
        raise HTTPException(400, "Only PDF and DOCX files are supported")

    file_path = os.path.join(tempfile.gettempdir(), f"{uuid.uuid4()}.{ext}")
    try:
        with open(file_path, "wb") as f:
            shutil.copyfileobj(file.file, f)
        if os.path.getsize(file_path) > MAX_BYTES:
            raise HTTPException(400, "File is larger than 5 MB")
        resume_text = parse_resume(file_path)
    finally:
        if os.path.exists(file_path):
            os.remove(file_path)

    if len(resume_text.strip()) < 50:
        raise HTTPException(
            400, "Could not read text from this file. Try a text-based PDF or DOCX."
        )

    try:
        resume_data = await analyze_resume(resume_text, role, level)
        questions = await generate_questions(resume_data)
    except Exception as e:
        print(f"Agent error: {e}")
        raise HTTPException(502, "The AI could not analyze this resume. Please try again.")

    return {
        "interview_id": str(uuid.uuid4()),
        "resume_data": resume_data,
        "questions": questions,
        "status": "ready",
    }
