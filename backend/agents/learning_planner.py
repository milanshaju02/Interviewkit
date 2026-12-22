import json
from crewai import Agent, Task, Crew
from services.json_utils import kickoff_json

MODEL = "groq/openai/gpt-oss-120b"


async def generate_study_plan(
    scores: list, weak_areas: list, target_role: str, level: str
) -> dict:
    planner = Agent(
        role="Career Development Coach",
        goal="Create actionable, personalized study plans",
        backstory="""You are an experienced mentor who helps students prepare for
        tech interviews. You write realistic week-by-week plans with specific
        topics and real FREE resources (YouTube channels, GitHub repos, docs).""",
        llm=MODEL,
        verbose=False,
        cache=False,
    )

    brief = [
        {
            "skill": s.get("skill"),
            "score": s.get("score"),
            "missing": s.get("missing_concepts", []),
        }
        for s in scores
    ]

    task = Task(
        description=f"""
        Create a study plan for a {level} {target_role} candidate.

        Weak areas: {weak_areas}
        Interview results: {json.dumps(brief, indent=2)}

        Make a 3 week plan focused on the weak areas. Use only FREE resources.

        Return ONLY this JSON:
        {{
            "overall_feedback": "one short paragraph about the performance",
            "total_weeks": 3,
            "plan": [
                {{"week": 1, "focus": "main topic",
                  "topics": ["topic 1", "topic 2", "topic 3"],
                  "resources": ["Resource name - platform"]}}
            ]
        }}
        No extra text.
        """,
        agent=planner,
        expected_output="JSON study plan",
    )

    crew = Crew(agents=[planner], tasks=[task], verbose=False)
    data = await kickoff_json(crew, "{", "}")
    data.setdefault("plan", [])
    return data
