-- Onboarding: buat rumah tangga secara atomik, dan terima undangan sekali pakai.
-- Fungsi SECURITY DEFINER tetap di schema private agar tidak terekspos langsung.

create function private.create_household(household_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_household_id uuid;
  current_user_id uuid;
  cleaned_name text;
begin
  current_user_id := (select auth.uid());

  if current_user_id is null then
    raise exception 'Kamu harus masuk dulu';
  end if;

  cleaned_name := btrim(household_name);

  if cleaned_name is null or char_length(cleaned_name) < 1 or char_length(cleaned_name) > 80 then
    raise exception 'Nama rumah tangga tidak valid';
  end if;

  if exists (
    select 1
    from public.household_members
    where user_id = current_user_id
  ) then
    raise exception 'Kamu sudah tergabung di rumah tangga';
  end if;

  insert into public.households (name, created_by)
  values (cleaned_name, current_user_id)
  returning id into new_household_id;

  insert into public.household_members (household_id, user_id, role)
  values (new_household_id, current_user_id, 'owner');

  return new_household_id;
end;
$$;

create function private.accept_household_invite(invite_code text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid;
  cleaned_code text;
  invite_row public.invites%rowtype;
  member_count integer;
begin
  current_user_id := (select auth.uid());

  if current_user_id is null then
    raise exception 'Kamu harus masuk dulu';
  end if;

  cleaned_code := upper(btrim(invite_code));

  if cleaned_code is null or cleaned_code = '' then
    raise exception 'Kode undangan wajib diisi';
  end if;

  if exists (
    select 1
    from public.household_members
    where user_id = current_user_id
  ) then
    raise exception 'Kamu sudah tergabung di rumah tangga';
  end if;

  select *
    into invite_row
  from public.invites
  where code = cleaned_code
  for update;

  if not found then
    raise exception 'Kode undangan tidak valid';
  end if;

  if invite_row.status <> 'pending' then
    raise exception 'Kode undangan sudah dipakai atau tidak berlaku';
  end if;

  if invite_row.expires_at <= now() then
    update public.invites
      set status = 'expired'
    where id = invite_row.id;

    raise exception 'Kode undangan sudah kedaluwarsa';
  end if;

  select count(*)
    into member_count
  from public.household_members
  where household_id = invite_row.household_id;

  if member_count >= 2 then
    raise exception 'Rumah tangga ini sudah penuh';
  end if;

  insert into public.household_members (household_id, user_id, role)
  values (invite_row.household_id, current_user_id, 'member');

  update public.invites
    set status = 'accepted',
        accepted_by = current_user_id,
        accepted_at = now()
  where id = invite_row.id;

  return invite_row.household_id;
end;
$$;

create function public.create_household(household_name text)
returns uuid
language sql
security invoker
set search_path = ''
as $$
  select private.create_household(household_name);
$$;

create function public.accept_household_invite(invite_code text)
returns uuid
language sql
security invoker
set search_path = ''
as $$
  select private.accept_household_invite(invite_code);
$$;

revoke execute on function private.create_household(text) from public;
revoke execute on function private.accept_household_invite(text) from public;
revoke execute on function public.create_household(text) from public;
revoke execute on function public.accept_household_invite(text) from public;

grant execute on function private.create_household(text) to authenticated;
grant execute on function private.accept_household_invite(text) to authenticated;
grant execute on function public.create_household(text) to authenticated;
grant execute on function public.accept_household_invite(text) to authenticated;

-- Hanya pemilik yang boleh membuat undangan.
drop policy if exists invites_insert on public.invites;

create policy invites_insert
on public.invites
for insert
to authenticated
with check (
  (select private.is_household_owner(household_id))
  and invited_by = (select auth.uid())
);
