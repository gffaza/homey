-- Bucket kategori untuk memisahkan kebutuhan, keinginan, cicilan, dan tabungan.
-- Ringkasan bulan dan export ikut membawa bucket agar dashboard tidak
-- mencampur belanja konsumsi dengan pindah tabungan.

create type public.finance_bucket as enum (
  'income',
  'living',
  'wants',
  'installment',
  'saving',
  'other'
);

alter table public.category_templates
  add column bucket public.finance_bucket;

update public.category_templates
set bucket = case
  when type = 'income' then 'income'::public.finance_bucket
  when name = 'Hiburan' then 'wants'::public.finance_bucket
  when name = 'Cicilan' then 'installment'::public.finance_bucket
  when name = 'Lainnya' then 'other'::public.finance_bucket
  else 'living'::public.finance_bucket
end;

insert into public.category_templates (name, type, sort_order, bucket)
values ('Tabungan', 'expense', 105, 'saving');

alter table public.category_templates
  alter column bucket set not null;

alter table public.category_templates
  add constraint category_templates_bucket_matches_type
  check (
    (type = 'income' and bucket = 'income')
    or (type = 'expense' and bucket <> 'income')
  );

alter table public.categories
  add column bucket public.finance_bucket;

update public.categories category
set bucket = template.bucket
from public.category_templates template
where category.name = template.name
  and category.type = template.type;

update public.categories
set bucket = case
  when type = 'income' then 'income'::public.finance_bucket
  else 'other'::public.finance_bucket
end
where bucket is null;

insert into public.categories (household_id, name, type, sort_order, bucket)
select household.id, 'Tabungan', 'expense', 105, 'saving'
from public.households household
where not exists (
  select 1
  from public.categories category
  where category.household_id = household.id
    and category.type = 'expense'
    and category.name = 'Tabungan'
);

alter table public.categories
  alter column bucket set not null;

alter table public.categories
  add constraint categories_bucket_matches_type
  check (
    (type = 'income' and bucket = 'income')
    or (type = 'expense' and bucket <> 'income')
  );

create or replace function private.seed_household_categories()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.categories (household_id, name, type, sort_order, bucket)
  select new.id, template.name, template.type, template.sort_order, template.bucket
  from public.category_templates template
  order by template.type, template.sort_order;

  return new;
end;
$$;

create or replace function private.monthly_finance_summary(p_start date, p_end date)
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
  living_total bigint;
  wants_total bigint;
  installment_total bigint;
  saving_total bigint;
  other_total bigint;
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
    coalesce(sum(t.amount) filter (where t.type = 'expense'), 0),
    coalesce(sum(t.amount) filter (where t.type = 'expense' and c.bucket = 'living'), 0),
    coalesce(sum(t.amount) filter (where t.type = 'expense' and c.bucket = 'wants'), 0),
    coalesce(sum(t.amount) filter (where t.type = 'expense' and c.bucket = 'installment'), 0),
    coalesce(sum(t.amount) filter (where t.type = 'expense' and c.bucket = 'saving'), 0),
    coalesce(sum(t.amount) filter (where t.type = 'expense' and c.bucket = 'other'), 0)
  into
    income_total,
    expense_total,
    living_total,
    wants_total,
    installment_total,
    saving_total,
    other_total
  from public.transactions t
  join public.categories c
    on c.id = t.category_id
   and c.household_id = t.household_id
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
    'living', living_total,
    'wants', wants_total,
    'installment', installment_total,
    'saving', saving_total,
    'other', other_total,
    'consumption', living_total + wants_total + other_total,
    'categories', category_rows
  );
end;
$$;

drop function if exists public.month_transaction_export(date, date);
drop function if exists private.month_transaction_export(date, date);

create function private.month_transaction_export(p_start date, p_end date)
returns table (
  occurred_on date,
  kind public.transaction_type,
  category_name text,
  bucket public.finance_bucket,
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
    c.bucket,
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

create function public.month_transaction_export(p_start date, p_end date)
returns table (
  occurred_on date,
  kind public.transaction_type,
  category_name text,
  bucket public.finance_bucket,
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

revoke execute on function private.month_transaction_export(date, date) from public;
revoke execute on function public.month_transaction_export(date, date) from public;
grant execute on function private.month_transaction_export(date, date) to authenticated;
grant execute on function public.month_transaction_export(date, date) to authenticated;
