import json
import asyncio
from crewai import Agent, Task, Crew

async def generate_study_plan(
    scores: list,
    weak_areas: list,
    target_role: str,
    level: str
) -> dict:
    
    planner = Agent(
        role="Career Development Coach",
        goal="Create actionable personalized study plans",
        backstory="""You are an experienced mentor who helps students 
        prepare for tech interviews. You create realistic week-by-week 
        study plans with specific topics and real free resources like 
        YouTube channels, GitHub repos, and documentation.""",
        llm="groq/llama-3.3-70b-versatile",
        verbose=False,
        cache=False
    )

    task = Task(
        description=f"""
        Create a study plan for this candidate:
        
        Target role: {level} {target_role}
        Weak areas identified: {weak_areas}
        Score summary: {json.dumps(scores, indent=2)}
        
        Create a 3 week study plan focusing on weak areas.
        Use only FREE resources (YouTube, GitHub, official docs).
        
        Return ONLY this JSON:
        {{
            "overall_feedback": "one paragraph summary of performance",
            "total_weeks": 3,
            "plan": [
                {{
                    "week": 1,
                    "focus": "main topic",
                    "topics": [
                        "specific topic 1",
                        "specific topic 2",
                        "specific topic 3"
                    ],
                    "resources": [
                        "Resource name — platform"
                    ]
                }}
            ]
        }}
        
        Return ONLY the JSON. No extra text.
        """,
        agent=planner,
        expected_output="JSON study plan"
    )

    crew = Crew(
        agents=[planner],
        tasks=[task],
        verbose=False
    )
    
    result = await asyncio.to_thread(crew.kickoff)
    result_text = str(result)
    
    start = result_text.find("{")
    end = result_text.rfind("}") + 1
    json_str = result_text[start:end]
    
    return json.loads(json_str)