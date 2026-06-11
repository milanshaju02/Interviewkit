from fastapi import APIRouter
from pydantic import BaseModel
from agents.learning_planner import generate_study_plan
from services.supabase_client import supabase

router = APIRouter()

class ReportRequest(BaseModel):
    interview_id: str
    user_id: str
    role: str
    level: str
    scores: list
    weak_areas: list
    duration_mins: int

@router.post("/api/report/generate")
async def generate_report(request: ReportRequest):
    """
    Called when interview is complete.
    Runs Agent 5 to generate study plan.
    Saves everything to Supabase.
    Returns complete report.
    
    request: all scores and interview details
    """
    
    # Step 1: Calculate overall score
    total_score = sum([s["score"] for s in request.scores])
    max_possible = len(request.scores) * 10
    overall_percentage = round((total_score / max_possible) * 100)
    
    # Step 2: Run Agent 5 — generate study plan
    study_plan = generate_study_plan(
        scores=request.scores,
        weak_areas=request.weak_areas,
        target_role=request.role,
        level=request.level
    )
    
    # Step 3: Save interview to Supabase
    supabase.table("interviews").insert({
        "id": request.interview_id,
        "user_id": request.user_id,
        "role": request.role,
        "level": request.level,
        "overall_score": overall_percentage,
        "duration_mins": request.duration_mins,
        "status": "completed"
    }).execute()
    
    # Step 4: Save study plan to Supabase
    supabase.table("study_plans").insert({
        "interview_id": request.interview_id,
        "plan_json": study_plan
    }).execute()
    
    # Step 5: Return full report
    return {
        "interview_id": request.interview_id,
        "overall_score": overall_percentage,
        "total_score": total_score,
        "max_possible": max_possible,
        "scores": request.scores,
        "study_plan": study_plan,
        "status": "complete"
    }

@router.get("/api/report/{interview_id}")
async def get_report(interview_id: str):
    """
    Fetches a saved report from Supabase.
    Used by report.html to display results.
    """
    
    # Get interview data
    interview = supabase.table("interviews")\
        .select("*")\
        .eq("id", interview_id)\
        .execute()
    
    # Get study plan
    plan = supabase.table("study_plans")\
        .select("*")\
        .eq("interview_id", interview_id)\
        .execute()
    
    return {
        "interview": interview.data[0],
        "study_plan": plan.data[0]["plan_json"]
    }