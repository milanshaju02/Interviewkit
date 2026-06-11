import json
import asyncio
from crewai import Agent, Task, Crew

async def get_interviewer_response(
    current_question: str,
    candidate_answer: str,
    conversation_history: list,
    questions_remaining: int
) -> dict:
    
    interviewer = Agent(
        role="Professional Technical Interviewer",
        goal="Conduct a natural realistic interview conversation",
        backstory="""You are a calm professional interviewer. You listen 
        carefully to answers. If an answer is too shallow or missing key 
        concepts you ask one specific follow-up question. If the answer 
        is good you briefly acknowledge it and move on. You never ask 
        more than 2 follow-ups per question. You keep responses short 
        and natural — maximum 2 sentences.""",
        llm="groq/llama-3.3-70b-versatile",
        verbose=False,
        cache=False
    )

    history_text = ""
    for turn in conversation_history[-6:]:
        history_text += f"{turn['role']}: {turn['content']}\n"

    task = Task(
        description=f"""
        You are conducting a technical interview.
        
        Recent conversation:
        {history_text}
        
        Current question asked: {current_question}
        Candidate just answered: {candidate_answer}
        Questions remaining: {questions_remaining}
        
        Decide what to do next:
        - If answer is incomplete or missing key concepts: 
          ask ONE specific follow-up question
        - If answer is good or questions_remaining is 0: 
          briefly acknowledge and say moving on
        
        Return ONLY this JSON:
        {{
            "response": "your short natural response here",
            "action": "followup" or "next"
        }}
        
        Response must be maximum 2 sentences.
        Sound like a real human interviewer not a robot.
        Return ONLY the JSON. No extra text.
        """,
        agent=interviewer,
        expected_output="JSON with response and action"
    )

    crew = Crew(
        agents=[interviewer],
        tasks=[task],
        verbose=False
    )
    
    result = await asyncio.to_thread(crew.kickoff)
    result_text = str(result)
    
    start = result_text.find("{")
    end = result_text.rfind("}") + 1
    json_str = result_text[start:end]
    
    return json.loads(json_str)