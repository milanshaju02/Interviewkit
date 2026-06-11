import json
import asyncio
from crewai import Agent, Task, Crew

async def evaluate_answer(
    question: str,
    answer: str,
    expected_keywords: list,
    question_type: str
) -> dict:
    
    evaluator = Agent(
        role="Interview Evaluation Expert",
        goal="Score interview answers fairly and give useful feedback",
        backstory="""You are a technical interview evaluator. You score 
        answers on accuracy, depth, and clarity. You are fair but 
        thorough. You always identify what was good and what was missing 
        in the answer.""",
        llm="groq/llama-3.3-70b-versatile",
        verbose=False,
        cache=False
    )

    task = Task(
        description=f"""
        Evaluate this interview answer:
        
        Question: {question}
        Question Type: {question_type}
        Expected concepts: {expected_keywords}
        Candidate answered: {answer}
        
        Score on these criteria:
        - Accuracy: Is the answer correct? (0-4 points)
        - Depth: Did they explain well with details? (0-3 points)
        - Clarity: Was it clearly communicated? (0-3 points)
        Total: 10 points maximum
        
        Return ONLY this JSON:
        {{
            "score": total score as integer,
            "breakdown": {{
                "accuracy": score out of 4,
                "depth": score out of 3,
                "clarity": score out of 3
            }},
            "strengths": ["what they got right"],
            "missing_concepts": ["important concepts they missed"],
            "feedback": "one sentence constructive feedback"
        }}
        
        Return ONLY the JSON. No extra text.
        """,
        agent=evaluator,
        expected_output="JSON with score and feedback"
    )

    crew = Crew(
        agents=[evaluator],
        tasks=[task],
        verbose=False
    )
    
    result = await asyncio.to_thread(crew.kickoff)
    result_text = str(result)
    
    start = result_text.find("{")
    end = result_text.rfind("}") + 1
    json_str = result_text[start:end]
    
    return json.loads(json_str)