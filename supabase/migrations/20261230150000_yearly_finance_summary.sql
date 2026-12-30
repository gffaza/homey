-- Proyeksi tahunan: ringkasan sisa per bulan dan bonus dalam satu tahun.
-- Sisa bulan = pemasukan − pengeluaran. Bonus = pemasukan kategori Bonus.

create function private.yearly_finance_summary(p_year integer)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  hid uuid;
  month_rows jsonb;
begin
  if (select auth.uid()) is null then
    raise exception 'Kamu harus masuk dulu';
  end if;

  hid := private.current_household_id();

  if hid is null then
    raise exception 'Rumah tangga tidak ditemukan';
  end if;

  if p_year is null or p_year < 2000 or p_year > 2100 then
    raise exception 'Tahun tidak valid';
  end if;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'month', to_char(months.month_start, 'YYYY-MM'),
        'income', coalesce(grouped.income, 0),
        'expense', coalesce(grouped.expense, 0),
        'balance', coalesce(grouped.income, 0) - coalesce(grouped.expense, 0),
        'bonus', coalesce(grouped.bonus, 0)
      )
      order by months.month_start
    ),
    '[]'::jsonb
  )
  into month_rows
  from generate_series(
    make_date(p_year, 1, 1),
    make_date(p_year, 12, 1),
    interval '1 month'
  ) as months(month_start)
  left join (
    select
      date_trunc('month', t.date)::date as month_start,
      coalesce(sum(t.amount) filter (where t.type = 'income'), 0)::bigint as income,
      coalesce(sum(t.amount) filter (where t.type = 'expense'), 0)::bigint as expense,
      coalesce(
        sum(t.amount) filter (
          where t.type = 'income' and c.name = 'Bonus'
        ),
        0
      )::bigint as bonus
    from public.transactions t
    join public.categories c
      on c.id = t.category_id
     and c.household_id = t.household_id
    where t.household_id = hid
      and t.date >= make_date(p_year, 1, 1)
      and t.date <= make_date(p_year, 12, 31)
    group by date_trunc('month', t.date)::date
  ) grouped
    on grouped.month_start = months.month_start::date;

  return jsonb_build_object(
    'year', p_year,
    'months', month_rows
  );
end;
$$;

create function public.yearly_finance_summary(p_year integer)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select private.yearly_finance_summary(p_year);
$$;

revoke execute on function private.yearly_finance_summary(integer) from public;
revoke execute on function public.yearly_finance_summary(integer) from public;
grant execute on function private.yearly_finance_summary(integer) to authenticated;
grant execute on function public.yearly_finance_summary(integer) to authenticated;
