-- migration: create initial schema for 10x-cards
-- created: utc timestamp: 2025-08-28 01:01:01
-- purpose: create types, tables and row-level security (rls) policies for flashcards, ai_statistics and generating_error_logs
-- this migration is production-ready and follows supabase cli best practices

-- note: all sql is in lowercase

-- note: user authentication is managed by supabase auth using auth.users table
-- no public.users table is created - use auth.users(id) as uuid primary key

----------------------------
-- create custom types
----------------------------

-- create type for flashcard source
create type flashcard_source as enum ('manual', 'ai_created', 'ai_edited');

-- create type for error types in generating_error_logs
create type error_type as enum ('timeout', 'invalid_response', 'connection_error', 'other');


----------------------------
-- create tables
----------------------------

-- table: flashcards
-- references auth.users(id) from supabase auth
create table if not exists flashcards (
    id serial primary key,
    user_id uuid not null references auth.users(id) on delete cascade,
    front varchar(200) not null,
    back varchar(5000) not null,
    source flashcard_source not null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- enable rls on flashcards
alter table flashcards enable row level security;

-- table: ai_statistics
-- references auth.users(id) from supabase auth
create table if not exists ai_statistics (
    id serial primary key,
    user_id uuid not null references auth.users(id) on delete cascade,
    model varchar not null,
    generated_count integer not null default 0,
    accepted_count integer,
    rejected_count integer,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- enable rls on ai_statistics (for consistency)
alter table ai_statistics enable row level security;

-- table: generating_error_logs
-- references auth.users(id) from supabase auth
create table if not exists generating_error_logs (
    id serial primary key,
    user_id uuid not null references auth.users(id) on delete cascade,
    model varchar(100) not null,
    source_text_hash varchar(64) not null,
    source_text_length integer not null check (source_text_length >= 0),
    error_message text not null,
    error_type error_type not null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- enable rls on generating_error_logs
alter table generating_error_logs enable row level security;


----------------------------
-- create indexes
----------------------------

-- index on flashcards.user_id for faster joins
create index if not exists idx_flashcards_user_id on flashcards(user_id);

-- index on ai_statistics.user_id for faster joins
create index if not exists idx_ai_statistics_user_id on ai_statistics(user_id);

-- index on generating_error_logs.user_id for faster joins
create index if not exists idx_error_logs_user_id on generating_error_logs(user_id);

----------------------------
-- create row-level security (rls) policies for flashcards
----------------------------

-- users can select only their own flashcards
create policy flashcards_select_owner on flashcards
    for select
    to authenticated
    using (user_id = auth.uid());

-- users can insert only their own flashcards
create policy flashcards_insert_owner on flashcards
    for insert
    to authenticated
    with check (user_id = auth.uid());

-- users can update only their own flashcards
create policy flashcards_update_owner on flashcards
    for update
    to authenticated
    using (user_id = auth.uid())
    with check (user_id = auth.uid());

-- users can delete only their own flashcards
create policy flashcards_delete_owner on flashcards
    for delete
    to authenticated
    using (user_id = auth.uid());


----------------------------
-- create row-level security (rls) policies for ai_statistics
----------------------------

-- users can select only their own statistics
create policy ai_statistics_select_owner on ai_statistics
    for select
    to authenticated
    using (user_id = auth.uid());

-- users can insert only their own statistics
create policy ai_statistics_insert_owner on ai_statistics
    for insert
    to authenticated
    with check (user_id = auth.uid());

-- users can update only their own statistics
create policy ai_statistics_update_owner on ai_statistics
    for update
    to authenticated
    using (user_id = auth.uid())
    with check (user_id = auth.uid());

-- users can delete only their own statistics
create policy ai_statistics_delete_owner on ai_statistics
    for delete
    to authenticated
    using (user_id = auth.uid());


----------------------------
-- create row-level security (rls) policies for generating_error_logs
----------------------------

-- users can select only their own error logs
create policy error_logs_select_owner on generating_error_logs
    for select
    to authenticated
    using (user_id = auth.uid());

-- users can insert only their own error logs
create policy error_logs_insert_owner on generating_error_logs
    for insert
    to authenticated
    with check (user_id = auth.uid());


-- end of migration
