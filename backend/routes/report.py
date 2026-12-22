from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from services.auth import get_current_user
from services.supabase_client import supabase
from agents.learning_planner import generate_study_plan

router = APIRouter()


class ReportRequest(BaseModel):
    interview_id: str
    role: str
    level: str
    scores: list
    weak_areas: list = []
    skipped: list = []
    duration_mins: int = 0


@router.post("/api/report/generate")
async def generate_report(
    request: ReportRequest, user_id: str = Depends(get_current_user)
):
    if not request.scores:
        raise HTTPException(400, "Answer at least one question before finishing")

    total = sum(float(s.get("score", 0)) for s in request.scores)
    max_possible = len(request.scores) * 10
    overall = round(total / max_possible * 100)

    weak = list(request.weak_areas)
    weak += [s.get("skill") for s in request.scores if float(s.get("score", 0)) < 6]
    # Skipped questions are topics the candidate did not know, so they count as gaps.
    weak += [s.get("skill") for s in request.skipped]
    weak = [w for w in dict.fromkeys(weak) if w]

    try:
        study_plan = await generate_study_plan(
            scores=request.scores,
            weak_areas=weak,
            target_role=request.role,
            level=request.level,
        )
    except Exception as e:
        print(f"Study plan error: {e}")
        study_plan = {
            "overall_feedback": "The study plan could not be generated this time.",
            "total_weeks": 0,
            "plan": [],
        }

    report = {
        "interview_id": request.interview_id,
        "role": request.role,
        "level": request.level,
        "overall_score": overall,
        "total_score": total,
        "max_possible": max_possible,
        "duration_mins": request.duration_mins,
        "scores": request.scores,
        "skipped": request.skipped,
        "total_questions": len(request.scores) + len(request.skipped),
        "study_plan": study_plan,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }

    try:
        supabase.table("interviews").upsert(
            {
                "id": request.interview_id,
                "user_id": user_id,
                "role": request.role,
                "level": request.level,
                "overall_score": overall,
                "duration_mins": request.duration_mins,
                "status": "completed",
                "report_json": report,
            }
        ).execute()
        report["saved"] = True
    except Exception as e:
        print(f"Supabase save error: {e}")
        report["saved"] = False

    return report


@router.get("/api/dashboard")
async def dashboard(user_id: str = Depends(get_current_user)):
    try:
        res = (
            supabase.table("interviews")
            .select("id, role, level, overall_score, duration_mins, created_at")
            .eq("user_id", user_id)
            .eq("status", "completed")
            .order("created_at", desc=True)
            .execute()
        )
    except Exception as e:
        print(f"Dashboard error: {e}")
        raise HTTPException(502, "Could not load your interviews right now")
    return {"interviews": res.data or []}


@router.get("/api/report/{interview_id}")
async def get_report(interview_id: str, user_id: str = Depends(get_current_user)):
    try:
        res = (
            supabase.table("interviews")
            .select("report_json")
            .eq("id", interview_id)
            .eq("user_id", user_id)
            .execute()
        )
    except Exception as e:
        print(f"Get report error: {e}")
        raise HTTPException(502, "Could not load this report right now")
    if not res.data or not res.data[0].get("report_json"):
        raise HTTPException(404, "Report not found")
    return res.data[0]["report_json"]


@router.delete("/api/report/{interview_id}")
async def delete_report(interview_id: str, user_id: str = Depends(get_current_user)):
    try:
        supabase.table("interviews").delete().eq("id", interview_id).eq(
            "user_id", user_id
        ).execute()
    except Exception as e:
        print(f"Delete error: {e}")
        raise HTTPException(502, "Could not delete this interview")
    return {"status": "deleted"}
