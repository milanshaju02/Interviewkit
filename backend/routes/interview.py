from fastapi import APIRouter
from pydantic import BaseModel
from agents.interviewer import get_interviewer_response
from agents.evaluator import evaluate_answer

router = APIRouter()

# Define what data we expect from frontend
class InterviewRequest(BaseModel):
    interview_id: str
    current_question: dict
    candidate_answer: str
    conversation_history: list
    questions_remaining: int

@router.post("/api/interview/respond")
async def interview_respond(request: InterviewRequest):
    """
    Called every time candidate submits an answer.
    Runs Agent 3 (interviewer response) and 
    Agent 4 (score this answer) simultaneously.
    Returns AI response + score.
    
    request: contains question, answer, history
    """
    
    # Run Agent 3 — get interviewer response
    interviewer_result = get_interviewer_response(
        current_question=request.current_question["question"],
        candidate_answer=request.candidate_answer,
        conversation_history=request.conversation_history,
        questions_remaining=request.questions_remaining
    )
    
    # Run Agent 4 — score this answer
    score_result = evaluate_answer(
        question=request.current_question["question"],
        answer=request.candidate_answer,
        expected_keywords=request.current_question.get("expected_keywords", []),
        question_type=request.current_question["type"]
    )
    
    # Return both results to frontend
    return {
        "ai_response": interviewer_result["response"],
        "action": interviewer_result["action"],
        "score": score_result,
        "status": "success"
    }