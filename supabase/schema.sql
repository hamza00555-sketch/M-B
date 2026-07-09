-- ============================================================
-- مخطط قاعدة بيانات تطبيق "مرشحات مكة" على Supabase
-- شغّلي هذا الملف في: Supabase Dashboard → SQL Editor
-- (الجداول ببادئة mb_ حتى لا تتعارض مع أي جداول أخرى في المشروع)
-- ============================================================

create table if not exists public.mb_candidates (
  id uuid primary key,
  group_code text not null,
  first_name text not null,
  family_name text not null,
  mother_name text,
  created_by text not null,
  created_at bigint not null,
  updated_at bigint not null
);
create index if not exists mb_candidates_group_idx on public.mb_candidates (group_code);

create table if not exists public.mb_reviews (
  id uuid primary key,
  group_code text not null,
  candidate_id uuid not null,
  user_name text not null,
  selected_tags text[] not null default '{}',
  impression_text text not null default '',
  missing_questions text[] not null default '{}',
  created_at bigint not null,
  updated_at bigint not null
);
create index if not exists mb_reviews_group_idx on public.mb_reviews (group_code);
create index if not exists mb_reviews_candidate_idx on public.mb_reviews (candidate_id);

create table if not exists public.mb_requirements (
  group_code text primary key,
  data jsonb not null,
  updated_at bigint not null
);

-- صفات/تاقات مخصّصة يضيفها المستخدمون، مشتركة لكل المجموعة
create table if not exists public.mb_custom_tags (
  id uuid primary key,
  group_code text not null,
  tag text not null,
  created_at bigint not null,
  unique (group_code, tag)
);
create index if not exists mb_custom_tags_group_idx on public.mb_custom_tags (group_code);

-- تفعيل RLS مع صلاحيات مفتوحة لمجموعة عائلية خاصة (تعتمد سرية رمز المجموعة)
alter table public.mb_candidates enable row level security;
alter table public.mb_reviews enable row level security;
alter table public.mb_requirements enable row level security;
alter table public.mb_custom_tags enable row level security;

create policy mb_candidates_all on public.mb_candidates
  for all to anon, authenticated using (true) with check (true);
create policy mb_reviews_all on public.mb_reviews
  for all to anon, authenticated using (true) with check (true);
create policy mb_requirements_all on public.mb_requirements
  for all to anon, authenticated using (true) with check (true);
create policy mb_custom_tags_all on public.mb_custom_tags
  for all to anon, authenticated using (true) with check (true);

-- تفعيل المزامنة اللحظية (Realtime)
alter publication supabase_realtime add table public.mb_candidates;
alter publication supabase_realtime add table public.mb_reviews;
alter publication supabase_realtime add table public.mb_requirements;
alter publication supabase_realtime add table public.mb_custom_tags;
