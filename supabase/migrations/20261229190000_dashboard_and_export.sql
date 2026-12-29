-- Ringkasan bulanan dihitung di database (SUM / GROUP BY), bukan di aplikasi.
-- Export memakai label anggota rumah tangga. Email diambil lewat fungsi
-- SECURITY DEFINER karena tabel auth.users tidak boleh dibaca langsung.

create function private.current_household_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select household_id
  from public.household_members
  where user_id = (select auth.uid())
  limit 1;
$$;

create function private.monthly_finance_summary(p_start date, p_end date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  hid uuid;
  income_total bigint;
  expense_total bigint;
  category_rows jsonb;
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

  select
    coalesce(sum(t.amount) filter (where t.type = 'income'), 0),
    coalesce(sum(t.amount) filter (where t.type = 'expense'), 0)
  into income_total, expense_total
  from public.transactions t
  where t.household_id = hid
    and t.date >= p_start
    and t.date <= p_end;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', grouped.category_id,
        'name', grouped.category_name,
        'total', grouped.total
      )
      order by grouped.total desc, grouped.category_name
    ),
    '[]'::jsonb
  )
  into category_rows
  from (
    select
      c.id as category_id,
      c.name as category_name,
      sum(t.amount)::bigint as total
    from public.transactions t
    join public.categories c
      on c.id = t.category_id
     and c.household_id = t.household_id
    where t.household_id = hid
      and t.type = 'expense'
      and t.date >= p_start
      and t.date <= p_end
    group by c.id, c.name
  ) grouped;

  return jsonb_build_object(
    'income', income_total,
    'expense', expense_total,
    'balance', income_total - expense_total,
    'categories', category_rows
  );
end;
$$;

create function public.monthly_finance_summary(p_start date, p_end date)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select private.monthly_finance_summary(p_start, p_end);
$$;

create function private.month_transaction_export(p_start date, p_end date)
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
    coalesce(u.email, 'Anggota')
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

create function public.month_transaction_export(p_start date, p_end date)
returns table (
  occurred_on date,
  kind public.transaction_type,
  category_name text,
  amount bigint,
  note text,
  recorded_by text
)
language sql
stable
security invoker
set search_path = ''
as $$
  select *
  from private.month_transaction_export(p_start, p_end);
$$;

revoke execute on function private.current_household_id() from public;
revoke execute on function private.monthly_finance_summary(date, date) from public;
revoke execute on function private.month_transaction_export(date, date) from public;
revoke execute on function public.monthly_finance_summary(date, date) from public;
revoke execute on function public.month_transaction_export(date, date) from public;

grant execute on function private.current_household_id() to authenticated;
grant execute on function private.monthly_finance_summary(date, date) to authenticated;
grant execute on function private.month_transaction_export(date, date) to authenticated;
grant execute on function public.monthly_finance_summary(date, date) to authenticated;
grant execute on function public.month_transaction_export(date, date) to authenticated;
