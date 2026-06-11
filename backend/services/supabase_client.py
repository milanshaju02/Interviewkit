import os
from supabase import create_client

# Read keys from .env file
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

# Create one supabase client used everywhere
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)