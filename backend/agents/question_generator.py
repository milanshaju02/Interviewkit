import json
from crewai import Agent, Task, Crew
from services.json_utils import kickoff_json

MODEL = "groq/openai/gpt-oss-120b"


async def generate_questions(resume_data: dict) -> list:
    generator = Agent(
        role="Senior Technical Interviewer",
        goal="Generate realistic, personalized interview questions",
        backstory="""You are a senior engineer who has conducted 500+ interviews.
        You ask sharp questions that reveal true understanding, and you always ask
        about the candidate's own projects, not generic trivia.""",
        llm=MODEL,
        verbose=False,
        cache=False,
    )

    task = Task(
        description=f"""
        Generate interview questions for this candidate:
        {json.dumps(resume_data, indent=2)}

        Generate exactly:
        - 5 technical questions based on their specific skills
        - 3 project questions about THEIR listed projects (implementation, challenges, decisions)
        - 3 HR questions based on their background

        Return ONLY a valid JSON array like:
        [
          {{"id": 1, "type": "technical", "question": "...", "skill": "Python",
            "expected_keywords": ["kw1", "kw2"]}}
        ]
        "type" must be technical, project or hr. "skill" must be ONE short skill name.
        Ids run 1..11 in order. No text before or after the array.
        """,
        agent=generator,
        expected_output="JSON array of 11 interview questions",
    )

    crew = Crew(agents=[generator], tasks=[task], verbose=False)
    questions = await kickoff_json(crew, "[", "]")
    for i, q in enumerate(questions, start=1):
        q["id"] = i
        q.setdefault("expected_keywords", [])
        q.setdefault("skill", "General")
    return questions
