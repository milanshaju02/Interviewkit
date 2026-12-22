-- Run this once in Supabase > SQL Editor.
-- Users now come from Supabase Auth (auth.users), so the old custom FK is removed.

alter table interviews drop constraint if exists interviews_user_id_fkey;

alter table interviews add column if not exists report_json jsonb;

create index if not exists interviews_user_created_idx
  on interviews (user_id, created_at desc);

-- RLS stays ON. The backend uses the service key, which bypasses RLS,
-- and the browser never talks to these tables directly.
alter table interviews enable row level security;
alter table study_plans enable row level security;
