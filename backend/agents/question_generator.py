import asyncio
import json
from crewai import Agent, Task, Crew

async def generate_questions(resume_data: dict) -> list:
    """
    Takes resume JSON and generates personalized interview questions.
    
    resume_data: dictionary from Agent 1
    returns: list of question objects
    """
    
    generator = Agent(
        role="Senior Technical Interviewer",
        goal="Generate realistic personalized interview questions",
        backstory="""You are a senior engineer who has conducted 500+ 
        interviews at top tech companies. You ask sharp questions that 
        reveal true understanding. You always ask project-specific 
        questions based on what the candidate actually built.""",
        llm="groq/llama-3.3-70b-versatile",
        verbose=False,
        cache=False
    )

    task = Task(
        description=f"""
        Generate interview questions for this candidate:
        
        {json.dumps(resume_data, indent=2)}
        
        Generate exactly these questions:
        - 5 technical questions based on their specific skills
        - 3 project questions about THEIR actual listed projects
          (ask about implementation details, challenges, decisions)
        - 3 HR questions based on their background and education
        
        Return ONLY a valid JSON array like this:
        [
            {{
                "id": 1,
                "type": "technical",
                "question": "question text here",
                "skill": "which skill this tests",
                "expected_keywords": ["keyword1", "keyword2"]
            }},
            {{
                "id": 2,
                "type": "project",
                "question": "question about their specific project",
                "skill": "relevant skill",
                "expected_keywords": ["keyword1", "keyword2"]
            }},
            {{
                "id": 3,
                "type": "hr",
                "question": "HR question text",
                "skill": "communication",
                "expected_keywords": ["keyword1", "keyword2"]
            }}
        ]
        
        Return ONLY the JSON array. No extra text.
        """,
        agent=generator,
        expected_output="JSON array of 11 interview questions"
    )

    crew = Crew(
        agents=[generator],
        tasks=[task],
        verbose=False
    )
    
    result = await asyncio.to_thread(crew.kickoff)
    result_text = str(result)
    
    # Extract JSON array from result
    start = result_text.find("[")
    end = result_text.rfind("]") + 1
    json_str = result_text[start:end]
    
    return json.loads(json_str)