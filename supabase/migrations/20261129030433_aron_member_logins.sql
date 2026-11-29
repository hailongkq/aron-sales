create or replace function public.aron_member_logins()
returns table(email text, confirmed boolean, last_sign_in_at timestamptz, sessions int, sess_start timestamptz, last_active timestamptz, user_agent text, ip text)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.aron_is_admin() then
    raise exception 'Chỉ quản trị viên mới xem được phiên đăng nhập' using errcode = '42501';
  end if;
  return query
  select m.email::text,
         (u.email_confirmed_at is not null),
         u.last_sign_in_at,
         (select count(*)::int from auth.sessions s where s.user_id = u.id),
         ls.created_at,
         ls.act,
         ls.user_agent,
         host(ls.ip)
  from public.aron_members m
  left join auth.users u on lower(u.email) = lower(m.email)
  left join lateral (
    select s.created_at, s.user_agent, s.ip,
           greatest(s.created_at, s.updated_at, (s.refreshed_at at time zone 'UTC')) as act
    from auth.sessions s where s.user_id = u.id
    order by 4 desc nulls last limit 1
  ) ls on true;
end $$;
revoke all on function public.aron_member_logins() from public, anon;
grant execute on function public.aron_member_logins() to authenticated;
