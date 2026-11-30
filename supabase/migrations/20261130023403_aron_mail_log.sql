-- Nhật ký email tự động (Apps Script ghi bằng service_role; chỉ admin đọc trong app, mục Email thông báo)
create table if not exists public.aron_mail_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  kind text not null check (kind in ('remind','test','request')),
  status text not null default 'sent' check (status in ('sent','skip','paused','error')),
  recipient text,
  subject text,
  items int not null default 0,
  note text
);
create index if not exists aron_mail_log_at_idx on public.aron_mail_log (at desc);
alter table public.aron_mail_log enable row level security;
create policy "admins read mail log" on public.aron_mail_log for select to authenticated using ((select public.aron_is_admin()));
