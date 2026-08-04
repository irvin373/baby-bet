-- supabase/seed.sql
insert into pools (invite_code, couple_names, close_date)
values ('4127', 'JB & Sam', '2026-08-12')
on conflict (invite_code) do nothing;
