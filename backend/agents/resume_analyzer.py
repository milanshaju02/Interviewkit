import os
import json
import asyncio
from crewai import Agent, Task, Crew

async def analyze_resume(resume_text: str, target_role: str, level: str) -> dict:
    """
    Takes raw resume text and returns structured JSON.
    
    resume_text: raw text extracted from PDF/DOCX
    target_role: e.g. "Backend Engineer"
    level: e.g. "Internship"
    returns: dictionary with skills, projects, education etc.
    """
    
    # Define the agent
    # This agent acts like an expert recruiter
    analyzer = Agent(
        role="Expert Resume Analyst",
        goal="Extract all relevant information from resume accurately",
        backstory="""You are a senior technical recruiter with 10 years 
        of experience hiring for top tech companies. You can instantly 
        identify skills, projects, and gaps in any resume.""",
        llm="groq/llama-3.3-70b-versatile",
        verbose=False,
        cache=False
    )

    # Define the task — what we want the agent to do
    task = Task(
        description=f"""
        Analyze this resume carefully for a {level} {target_role} position.
        
        RESUME TEXT:
        {resume_text}
        
        Extract and return ONLY a valid JSON object with these exact keys:
        
        {{
            "skills": ["list of technical skills found"],
            "projects": [
                {{
                    "name": "project name",
                    "description": "one line description",
                    "tech_used": ["technologies used"]
                }}
            ],
            "education": {{
                "degree": "degree name",
                "branch": "branch/major",
                "college": "college name"
            }},
            "experience": "work experience or No work experience",
            "weak_areas": ["skills important for {target_role} but missing"],
            "target_role": "{target_role}",
            "level": "{level}"
        }}
        
        Return ONLY the JSON. No extra text before or after.
        """,
        agent=analyzer,
        expected_output="Valid JSON object with resume analysis"
    )

    # Run the crew
    crew = Crew(
        agents=[analyzer],
        tasks=[task],
        verbose=False
    )
    
    result = await asyncio.to_thread(crew.kickoff)
    result_text = str(result)
    
    # Extract JSON from result
    # Sometimes LLM adds extra text so we find the JSON part
    start = result_text.find("{")
    end = result_text.rfind("}") + 1
    json_str = result_text[start:end]
    
    return json.loads(json_str)