from fastapi import Header, HTTPException
from services.supabase_client import supabase


def get_current_user(authorization: str = Header(None)) -> str:
    """Verify the Supabase access token sent by the React app and return the user id."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Please sign in first")
    token = authorization.split(" ", 1)[1]
    try:
        res = supabase.auth.get_user(token)
        return res.user.id
    except Exception:
        raise HTTPException(status_code=401, detail="Session expired, please sign in again")
