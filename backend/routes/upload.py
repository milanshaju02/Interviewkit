import os
import uuid
import shutil
import tempfile
from fastapi import APIRouter, UploadFile, File, Form
from services.resume_parser import parse_resume
from agents.resume_analyzer import analyze_resume
from agents.question_generator import generate_questions

router = APIRouter()

@router.post("/api/upload")
async def upload_resume(
    file: UploadFile = File(...),
    role: str = Form(...),
    level: str = Form(...)
):
    # Step 1: Save uploaded file temporarily
    file_id = str(uuid.uuid4())
    ext = file.filename.split(".")[-1].lower()

    if ext not in ["pdf", "docx"]:
        return {"error": "Only PDF and DOCX files supported"}

    # Windows compatible temp folder
    file_path = os.path.join(tempfile.gettempdir(), f"{file_id}.{ext}")

    with open(file_path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    # Step 2: Extract text from resume
    resume_text = parse_resume(file_path)

    # Step 3: Clean up temp file
    os.remove(file_path)

    # Step 4: Run Agent 1 — await added ✅
    resume_data = await analyze_resume(resume_text, role, level)

    # Step 5: Run Agent 2 — await added ✅
    questions = await generate_questions(resume_data)

    # Step 6: Create interview ID
    interview_id = str(uuid.uuid4())

    return {
        "interview_id": interview_id,
        "resume_data": resume_data,
        "questions": questions,
        "status": "ready"
    }