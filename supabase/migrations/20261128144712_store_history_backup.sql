create table if not exists public.aron_store_history (hid bigint generated always as identity primary key, id text not null, data jsonb not null, saved_at timestamptz not null default now(), note text);
alter table public.aron_store_history enable row level security;
insert into public.aron_store_history(id, data, note) select id, data, 'Trước khi thay bằng bộ dummy SGPWR/MKFOOD/VLOG' from public.aron_store where id = 'main';
