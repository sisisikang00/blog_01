create extension if not exists "pgcrypto";

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null,
  content text not null,
  thumbnail text,
  category text not null default 'ai-tools',
  tags text[] not null default '{}',
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_posts_published_created_at on public.posts (published, created_at desc);
create index if not exists idx_posts_category on public.posts (category);

create table if not exists public.slug_redirects (
  id uuid primary key default gen_random_uuid(),
  old_slug text not null unique,
  new_slug text not null,
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_posts_updated_at on public.posts;
create trigger trg_posts_updated_at
before update on public.posts
for each row execute function public.set_updated_at();

alter table public.posts enable row level security;
alter table public.slug_redirects enable row level security;

drop policy if exists "Public can read published posts" on public.posts;
create policy "Public can read published posts"
on public.posts for select
using (published = true or auth.role() = 'authenticated');

drop policy if exists "Authenticated users can manage posts" on public.posts;
create policy "Authenticated users can manage posts"
on public.posts for all
using (auth.role() = 'authenticated')
with check (auth.role() = 'authenticated');

drop policy if exists "Public can read slug redirects" on public.slug_redirects;
create policy "Public can read slug redirects"
on public.slug_redirects for select using (true);

drop policy if exists "Authenticated users can manage redirects" on public.slug_redirects;
create policy "Authenticated users can manage redirects"
on public.slug_redirects for all
using (auth.role() = 'authenticated')
with check (auth.role() = 'authenticated');

insert into storage.buckets (id, name, public)
values ('blog-images', 'blog-images', true)
on conflict (id) do nothing;

drop policy if exists "Public can view blog images" on storage.objects;
create policy "Public can view blog images"
on storage.objects for select using (bucket_id = 'blog-images');

drop policy if exists "Authenticated users can upload blog images" on storage.objects;
create policy "Authenticated users can upload blog images"
on storage.objects for insert
with check (bucket_id = 'blog-images' and auth.role() = 'authenticated');

-- 일별 방문자 수 집계 테이블 (KST 날짜 기준)
create table if not exists public.daily_visits (
  visit_date date primary key,
  count integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.daily_visits enable row level security;

drop policy if exists "Authenticated users can read daily visits" on public.daily_visits;
create policy "Authenticated users can read daily visits"
on public.daily_visits for select
using (auth.role() = 'authenticated');
