-- auth.users.email bertipe varchar. Fungsi export mengembalikan text,
-- jadi email harus di-cast agar tipe kolom cocok.

create or replace function private.month_transaction_export(p_start date, p_end date)
returns table (
  occurred_on date,
  kind public.transaction_type,
  category_name text,
  amount bigint,
  note text,
  recorded_by text
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  hid uuid;
begin
  if (select auth.uid()) is null then
    raise exception 'Kamu harus masuk dulu';
  end if;

  hid := private.current_household_id();

  if hid is null then
    raise exception 'Rumah tangga tidak ditemukan';
  end if;

  if p_start is null or p_end is null or p_end < p_start then
    raise exception 'Rentang tanggal tidak valid';
  end if;

  return query
  select
    t.date,
    t.type,
    c.name,
    t.amount,
    t.note,
    coalesce(u.email::text, 'Anggota')
  from public.transactions t
  join public.categories c
    on c.id = t.category_id
   and c.household_id = t.household_id
  left join auth.users u
    on u.id = t.created_by
  where t.household_id = hid
    and t.date >= p_start
    and t.date <= p_end
  order by t.date, t.created_at, t.id;
end;
$$;
