create table students (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  avatar_url text,
  bio text,
  voice_bio_url text,
  created_at timestamptz default now()
);

create table memories (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references students(id) on delete cascade,
  caption text,
  media_type text check (media_type in ('photo','video','voice','text')),
  media_url text,
  voice_url text,
  likes_count integer default 0,
  created_at timestamptz default now()
);

create table likes (
  id uuid primary key default gen_random_uuid(),
  memory_id uuid references memories(id) on delete cascade,
  student_id uuid references students(id) on delete cascade,
  created_at timestamptz default now(),
  unique(memory_id, student_id)
);

create table comments (
  id uuid primary key default gen_random_uuid(),
  memory_id uuid references memories(id) on delete cascade,
  student_id uuid references students(id) on delete cascade,
  content text not null,
  created_at timestamptz default now()
);

create index on memories(student_id);
create index on memories(created_at desc);
create index on likes(memory_id);
create index on comments(memory_id);

create or replace function increment_likes(memory_id uuid)
returns void language sql as $$
  update memories set likes_count = likes_count + 1 where id = memory_id;
$$;

create or replace function decrement_likes(memory_id uuid)
returns void language sql as $$
  update memories set likes_count = greatest(likes_count - 1, 0) where id = memory_id;
$$;
