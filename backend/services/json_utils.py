import json
import asyncio


def extract_json(text: str, open_ch: str = "{", close_ch: str = "}"):
    """Pull the first JSON object/array out of an LLM response."""
    start = text.find(open_ch)
    end = text.rfind(close_ch) + 1
    if start == -1 or end == 0:
        raise ValueError("No JSON found in model response")
    return json.loads(text[start:end])


async def kickoff_json(crew, open_ch: str = "{", close_ch: str = "}", retries: int = 2):
    """Run a CrewAI crew in a thread and parse JSON, retrying on bad output."""
    last_error = None
    for _ in range(retries + 1):
        try:
            result = await asyncio.to_thread(crew.kickoff)
            return extract_json(str(result), open_ch, close_ch)
        except Exception as e:  # bad JSON, rate limit blip, etc.
            last_error = e
    raise last_error
