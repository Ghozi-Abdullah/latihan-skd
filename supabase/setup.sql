-- =====================================================================
-- Latihan SKD CPNS 2026 · skrip setup Supabase
-- Cara pakai: Supabase → SQL Editor → New query → tempel seluruh isi
-- file ini → Run. Aman dijalankan ulang saat ada versi baru.
--
-- Isi:
--   profil pengguna, progres belajar, pengaturan pendaftaran,
--   pengumuman, soal tambahan, hasil tanding Arena, tantangan harian,
--   aturan keamanan (RLS), dan fungsi khusus admin.
-- Akun pertama yang mendaftar otomatis menjadi admin.
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------
-- Tabel
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  username     text not null unique check (username ~ '^[a-z0-9_]{3,20}$'),
  display_name text not null default '' check (char_length(display_name) <= 40),
  role         text not null default 'member' check (role in ('member', 'admin')),
  banned       boolean not null default false,
  tasks_done   int not null default 0,   -- tugas jadwal yang dicentang
  tasks_week   int not null default 0,   -- tugas jadwal minggu ini
  week_key     text not null default '',
  active_days  int not null default 0,   -- jumlah hari belajar
  streak       int not null default 0,   -- hari beruntun saat ini
  xp           int not null default 0,   -- XP Arena
  rating       int not null default 1000,
  wins         int not null default 0,
  matches      int not null default 0,
  answered     int not null default 0,   -- total soal dijawab
  best_tryout  int not null default 0,
  rajin        int generated always as (tasks_done * 10 + active_days * 5) stored,
  created_at   timestamptz not null default now(),
  last_seen    timestamptz not null default now()
);

create table if not exists public.progress (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.settings (
  key   text primary key,
  value jsonb not null
);
insert into public.settings (key, value) values ('registration', '{"open": true, "code": ""}') on conflict (key) do nothing;

create table if not exists public.announcements (
  id         bigint generated always as identity primary key,
  title      text not null check (char_length(title) between 1 and 120),
  body       text not null default '' check (char_length(body) <= 2000),
  active     boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null
);

create table if not exists public.custom_questions (
  id         bigint generated always as identity primary key,
  s          text not null check (s in ('TWK', 'TIU', 'TKP')),
  sub        text not null check (char_length(sub) between 1 and 60),
  q          text not null check (char_length(q) between 5 and 3000),
  o          jsonb not null check (jsonb_typeof(o) = 'array' and jsonb_array_length(o) = 5),
  a          int check (a between 0 and 4),
  p          text not null default '' check (char_length(p) <= 4000),
  active     boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null
);

create table if not exists public.match_results (
  id           bigint generated always as identity primary key,
  match_id     text not null,
  user_id      uuid not null references auth.users (id) on delete cascade,
  mode         text not null default 'online',
  place        int not null check (place between 1 and 8),
  players      int not null check (players between 1 and 8),
  humans       int not null check (humans between 1 and 8),
  score        int not null check (score between 0 and 5000),
  correct      int not null check (correct between 0 and 50),
  rounds       int not null check (rounds between 1 and 50),
  rating_after int,
  created_at   timestamptz not null default now(),
  unique (match_id, user_id)
);

create table if not exists public.daily_scores (
  day        date not null,
  user_id    uuid not null references auth.users (id) on delete cascade,
  score      int not null,
  correct    int not null,
  ms         int not null,
  created_at timestamptz not null default now(),
  primary key (day, user_id)
);

create index if not exists profiles_rajin_idx  on public.profiles (rajin desc);
create index if not exists profiles_rating_idx on public.profiles (rating desc);
create index if not exists match_results_created_idx on public.match_results (created_at desc);
create index if not exists daily_scores_day_idx on public.daily_scores (day, score desc);

-- ---------------------------------------------------------------------
-- Fungsi bantu
-- ---------------------------------------------------------------------
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin' and not banned);
$$;

create or replace function public.is_active_user() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and not banned);
$$;

-- Profil otomatis saat akun dibuat; memeriksa pendaftaran dibuka/kode undangan.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  reg   jsonb;
  uname text;
  first_user boolean;
begin
  uname := lower(coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1)));
  select value into reg from public.settings where key = 'registration';
  first_user := not exists (select 1 from public.profiles where role = 'admin');
  if not first_user then
    if coalesce((reg ->> 'open')::boolean, true) = false then
      raise exception 'Pendaftaran sedang ditutup oleh admin.';
    end if;
    if coalesce(reg ->> 'code', '') <> '' and coalesce(new.raw_user_meta_data ->> 'invite', '') <> reg ->> 'code' then
      raise exception 'Kode undangan salah.';
    end if;
  end if;
  insert into public.profiles (id, username, display_name, role)
  values (new.id, uname, left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), uname), 40),
          case when first_user then 'admin' else 'member' end);
  insert into public.progress (user_id) values (new.id) on conflict do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Pengguna biasa tidak bisa mengubah peran, status, atau username-nya sendiri.
create or replace function public.protect_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    new.role := old.role;
    new.banned := old.banned;
    new.username := old.username;
  end if;
  return new;
end $$;

drop trigger if exists protect_profile on public.profiles;
create trigger protect_profile before update on public.profiles
  for each row execute function public.protect_profile();

-- ---------------------------------------------------------------------
-- Fungsi untuk halaman daftar (boleh dipanggil tanpa login)
-- ---------------------------------------------------------------------
create or replace function public.username_available(name text) returns boolean
language sql stable security definer set search_path = public as $$
  select not exists (select 1 from public.profiles where username = lower(name));
$$;

create or replace function public.registration_status() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'open', coalesce((value ->> 'open')::boolean, true),
    'code_required', coalesce(value ->> 'code', '') <> '',
    'has_admin', exists (select 1 from public.profiles where role = 'admin'))
  from public.settings where key = 'registration';
$$;

-- Tantangan harian: simpan skor terbaik hari ini (zona waktu WIB).
create or replace function public.submit_daily(p_score int, p_correct int, p_ms int) returns void
language plpgsql security definer set search_path = public as $$
declare d date := (now() at time zone 'Asia/Jakarta')::date;
begin
  if auth.uid() is null or not public.is_active_user() then raise exception 'Akun tidak aktif.'; end if;
  if p_score < 0 or p_score > 2000 or p_correct < 0 or p_correct > 10 or p_ms < 0 then raise exception 'Skor tidak valid.'; end if;
  insert into public.daily_scores (day, user_id, score, correct, ms) values (d, auth.uid(), p_score, p_correct, p_ms)
  on conflict (day, user_id) do update set score = excluded.score, correct = excluded.correct, ms = excluded.ms, created_at = now()
  where excluded.score > public.daily_scores.score or (excluded.score = public.daily_scores.score and excluded.ms < public.daily_scores.ms);
end $$;

-- ---------------------------------------------------------------------
-- Fungsi khusus admin
-- ---------------------------------------------------------------------
create or replace function public.admin_set_password(target uuid, new_password text) returns void
language plpgsql security definer set search_path = public, extensions, auth as $$
begin
  if not public.is_admin() then raise exception 'Hanya admin.'; end if;
  if char_length(coalesce(new_password, '')) < 8 then raise exception 'Kata sandi minimal 8 karakter.'; end if;
  update auth.users set encrypted_password = extensions.crypt(new_password, extensions.gen_salt('bf')), updated_at = now() where id = target;
end $$;

create or replace function public.admin_set_role(target uuid, new_role text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Hanya admin.'; end if;
  if new_role not in ('member', 'admin') then raise exception 'Peran tidak dikenal.'; end if;
  if new_role = 'member' and (select count(*) from public.profiles where role = 'admin' and not banned) <= 1
     and exists (select 1 from public.profiles where id = target and role = 'admin') then
    raise exception 'Harus ada minimal satu admin.';
  end if;
  update public.profiles set role = new_role where id = target;
end $$;

create or replace function public.admin_set_banned(target uuid, is_banned boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Hanya admin.'; end if;
  if target = auth.uid() then raise exception 'Tidak bisa menonaktifkan akun sendiri.'; end if;
  update public.profiles set banned = is_banned where id = target;
end $$;

create or replace function public.admin_reset_progress(target uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Hanya admin.'; end if;
  update public.progress set data = '{}'::jsonb, updated_at = now() where user_id = target;
  update public.profiles set tasks_done = 0, tasks_week = 0, active_days = 0, streak = 0, xp = 0, rating = 1000,
    wins = 0, matches = 0, answered = 0, best_tryout = 0 where id = target;
  delete from public.match_results where user_id = target;
  delete from public.daily_scores where user_id = target;
end $$;

create or replace function public.admin_delete_user(target uuid) returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  if not public.is_admin() then raise exception 'Hanya admin.'; end if;
  if target = auth.uid() then raise exception 'Tidak bisa menghapus akun sendiri.'; end if;
  delete from auth.users where id = target;
end $$;

create or replace function public.admin_set_registration(is_open boolean, invite_code text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Hanya admin.'; end if;
  insert into public.settings (key, value) values ('registration', jsonb_build_object('open', is_open, 'code', coalesce(trim(invite_code), '')))
  on conflict (key) do update set value = excluded.value;
end $$;

create or replace function public.admin_get_registration() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Hanya admin.'; end if;
  return (select value from public.settings where key = 'registration');
end $$;

-- Hak eksekusi fungsi
revoke all on function public.username_available(text), public.registration_status(), public.submit_daily(int, int, int),
  public.admin_set_password(uuid, text), public.admin_set_role(uuid, text), public.admin_set_banned(uuid, boolean),
  public.admin_reset_progress(uuid), public.admin_delete_user(uuid), public.admin_set_registration(boolean, text),
  public.admin_get_registration(), public.handle_new_user(), public.protect_profile() from public;
grant execute on function public.username_available(text), public.registration_status() to anon, authenticated;
grant execute on function public.submit_daily(int, int, int), public.admin_set_password(uuid, text), public.admin_set_role(uuid, text),
  public.admin_set_banned(uuid, boolean), public.admin_reset_progress(uuid), public.admin_delete_user(uuid),
  public.admin_set_registration(boolean, text), public.admin_get_registration() to authenticated;
grant execute on function public.is_admin(), public.is_active_user() to anon, authenticated;

-- ---------------------------------------------------------------------
-- Aturan keamanan baris (RLS)
-- ---------------------------------------------------------------------
alter table public.profiles         enable row level security;
alter table public.progress         enable row level security;
alter table public.settings         enable row level security;
alter table public.announcements    enable row level security;
alter table public.custom_questions enable row level security;
alter table public.match_results    enable row level security;
alter table public.daily_scores     enable row level security;

grant select, update on public.profiles to authenticated;
grant select, insert, update on public.progress to authenticated;
grant select on public.announcements to anon, authenticated;
grant insert, update, delete on public.announcements to authenticated;
grant select, insert, update, delete on public.custom_questions to authenticated;
grant select, insert, delete on public.match_results to authenticated;
grant select, delete on public.daily_scores to authenticated;

do $$ declare r record; begin
  for r in select policyname, tablename from pg_policies where schemaname = 'public'
    and tablename in ('profiles', 'progress', 'settings', 'announcements', 'custom_questions', 'match_results', 'daily_scores')
  loop execute format('drop policy if exists %I on public.%I', r.policyname, r.tablename); end loop;
end $$;

-- profil: semua pengguna yang masuk boleh melihat (untuk peringkat); hanya pemilik/admin yang mengubah
create policy profiles_select on public.profiles for select to authenticated using (true);
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = auth.uid() and not banned) with check (id = auth.uid());
create policy profiles_update_admin on public.profiles for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- progres: pemilik (dan admin untuk dilihat)
create policy progress_select on public.progress for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy progress_insert on public.progress for insert to authenticated with check (user_id = auth.uid() and public.is_active_user());
create policy progress_update on public.progress for update to authenticated
  using (user_id = auth.uid() and public.is_active_user()) with check (user_id = auth.uid());

-- pengaturan: hanya lewat fungsi admin (tidak ada akses langsung)

-- pengumuman: semua orang melihat yang aktif; admin mengelola
create policy ann_select on public.announcements for select to anon, authenticated using (active or public.is_admin());
create policy ann_insert on public.announcements for insert to authenticated with check (public.is_admin());
create policy ann_update on public.announcements for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy ann_delete on public.announcements for delete to authenticated using (public.is_admin());

-- soal tambahan: pengguna masuk melihat yang aktif; admin mengelola
create policy cq_select on public.custom_questions for select to authenticated using (active or public.is_admin());
create policy cq_insert on public.custom_questions for insert to authenticated with check (public.is_admin());
create policy cq_update on public.custom_questions for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy cq_delete on public.custom_questions for delete to authenticated using (public.is_admin());

-- hasil tanding: semua melihat; masing-masing menyimpan hasilnya sendiri
create policy mr_select on public.match_results for select to authenticated using (true);
create policy mr_insert on public.match_results for insert to authenticated with check (user_id = auth.uid() and public.is_active_user());
create policy mr_delete on public.match_results for delete to authenticated using (public.is_admin());

-- tantangan harian: semua melihat; simpan lewat fungsi submit_daily
create policy ds_select on public.daily_scores for select to authenticated using (true);
create policy ds_delete on public.daily_scores for delete to authenticated using (public.is_admin());
