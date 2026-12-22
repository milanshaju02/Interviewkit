from crewai import Agent, Task, Crew
from services.json_utils import kickoff_json

MODEL = "groq/openai/gpt-oss-120b"


async def analyze_resume(resume_text: str, target_role: str, level: str) -> dict:
    analyzer = Agent(
        role="Expert Resume Analyst",
        goal="Extract all relevant information from a resume accurately",
        backstory="""You are a senior technical recruiter with 10 years of
        experience hiring for top tech companies. You instantly identify skills,
        projects and gaps in any resume.""",
        llm=MODEL,
        verbose=False,
        cache=False,
    )

    task = Task(
        description=f"""
        Analyze this resume for a {level} {target_role} position.

        RESUME TEXT:
        {resume_text[:12000]}

        Return ONLY a valid JSON object with exactly these keys:
        {{
            "skills": ["technical skills found"],
            "projects": [
                {{"name": "project name", "description": "one line", "tech_used": ["tech"]}}
            ],
            "education": {{"degree": "", "branch": "", "college": ""}},
            "experience": "work experience or No work experience",
            "weak_areas": ["skills important for {target_role} but missing"],
            "target_role": "{target_role}",
            "level": "{level}"
        }}
        No text before or after the JSON.
        """,
        agent=analyzer,
        expected_output="Valid JSON object with resume analysis",
    )

    crew = Crew(agents=[analyzer], tasks=[task], verbose=False)
    data = await kickoff_json(crew, "{", "}")
    data.setdefault("skills", [])
    data.setdefault("projects", [])
    data.setdefault("weak_areas", [])
    return data
