import asyncio
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from services.auth import get_current_user
from agents.interviewer import get_interviewer_response
from agents.evaluator import evaluate_answer

router = APIRouter()


class InterviewRequest(BaseModel):
    interview_id: str
    current_question: dict
    candidate_answer: str
    conversation_history: list
    questions_remaining: int


@router.post("/api/interview/respond")
async def interview_respond(
    request: InterviewRequest, user_id: str = Depends(get_current_user)
):
    q = request.current_question
    try:
        # Interviewer reply and scoring run at the same time to save waiting.
        interviewer_result, score_result = await asyncio.gather(
            get_interviewer_response(
                current_question=q["question"],
                candidate_answer=request.candidate_answer,
                conversation_history=request.conversation_history,
                questions_remaining=request.questions_remaining,
            ),
            evaluate_answer(
                question=q["question"],
                answer=request.candidate_answer,
                expected_keywords=q.get("expected_keywords", []),
                question_type=q.get("type", "technical"),
            ),
        )
    except Exception as e:
        print(f"Interview agent error: {e}")
        raise HTTPException(502, "The AI interviewer had a hiccup. Please send your answer again.")

    return {
        "ai_response": interviewer_result["response"],
        "action": interviewer_result["action"],
        "score": score_result,
        "status": "success",
    }
