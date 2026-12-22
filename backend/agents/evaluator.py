from crewai import Agent, Task, Crew
from services.json_utils import kickoff_json

MODEL = "groq/openai/gpt-oss-120b"


async def evaluate_answer(
    question: str, answer: str, expected_keywords: list, question_type: str
) -> dict:
    evaluator = Agent(
        role="Interview Evaluation Expert",
        goal="Score interview answers fairly and give useful feedback",
        backstory="""You are a technical interview evaluator. You score on
        accuracy, depth and clarity, are fair but thorough, and always name what
        was good and what was missing.""",
        llm=MODEL,
        verbose=False,
        cache=False,
    )

    task = Task(
        description=f"""
        Evaluate this interview answer.

        Question: {question}
        Question type: {question_type}
        Expected concepts: {expected_keywords}
        Candidate answered: {answer}

        Score: accuracy 0-4, depth 0-3, clarity 0-3 (total 10).

        Return ONLY this JSON:
        {{
            "score": 0,
            "breakdown": {{"accuracy": 0, "depth": 0, "clarity": 0}},
            "strengths": ["what they got right"],
            "missing_concepts": ["important concepts missed"],
            "feedback": "one sentence of constructive feedback"
        }}
        No extra text.
        """,
        agent=evaluator,
        expected_output="JSON with score and feedback",
    )

    crew = Crew(agents=[evaluator], tasks=[task], verbose=False)
    data = await kickoff_json(crew, "{", "}")
    try:
        data["score"] = max(0, min(10, int(round(float(data.get("score", 0))))))
    except (TypeError, ValueError):
        data["score"] = 0
    data.setdefault("breakdown", {})
    data.setdefault("strengths", [])
    data.setdefault("missing_concepts", [])
    data.setdefault("feedback", "")
    return data
