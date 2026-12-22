import os
from supabase import create_client

SUPABASE_URL = os.getenv("SUPABASE_URL")
# The backend uses the service key (server-side only, never exposed to the browser).
# It falls back to SUPABASE_KEY so older setups still start.
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_KEY") or os.getenv("SUPABASE_KEY")

supabase = create_client(SUPABASE_URL, SUPABASE_KEY)
