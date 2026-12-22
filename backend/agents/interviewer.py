from crewai import Agent, Task, Crew
from services.json_utils import kickoff_json

MODEL = "groq/openai/gpt-oss-120b"


async def get_interviewer_response(
    current_question: str,
    candidate_answer: str,
    conversation_history: list,
    questions_remaining: int,
) -> dict:
    interviewer = Agent(
        role="Professional Technical Interviewer",
        goal="Conduct a natural, realistic interview conversation",
        backstory="""You are a calm professional interviewer. If an answer is
        shallow or misses key concepts you ask ONE specific follow-up. If it is
        good you briefly acknowledge it and move on. Keep replies to at most
        2 sentences and sound human.""",
        llm=MODEL,
        verbose=False,
        cache=False,
    )

    history_text = ""
    for turn in conversation_history[-6:]:
        history_text += f"{turn.get('role')}: {turn.get('content')}\n"

    task = Task(
        description=f"""
        Recent conversation:
        {history_text}

        Current question: {current_question}
        Candidate just answered: {candidate_answer}
        Questions remaining after this one: {questions_remaining}

        Decide:
        - answer incomplete or missing key concepts -> ask ONE specific follow-up (action "followup")
        - answer good, or the candidate says they don't know -> acknowledge briefly (action "next")

        Return ONLY this JSON:
        {{"response": "your reply, max 2 sentences", "action": "followup"}}
        action must be "followup" or "next". No extra text.
        """,
        agent=interviewer,
        expected_output="JSON with response and action",
    )

    crew = Crew(agents=[interviewer], tasks=[task], verbose=False)
    data = await kickoff_json(crew, "{", "}")
    if data.get("action") not in ("followup", "next"):
        data["action"] = "next"
    data.setdefault("response", "Thanks. Let's move on.")
    return data
