-- Tagihan rutin: simpan hari jatuh tempo asli (1-31) agar 31 Januari
-- menjadi 28/29 Februari, lalu kembali ke 31 di bulan yang punya 31 hari.
-- Pembayaran atomik: satu transaksi pengeluaran + maju next_due_date.
-- Unik (bill_id, due_date) membuat tekan dua kali aman.

alter table public.recurring_bills
  add column due_day smallint;

update public.recurring_bills
set due_day = extract(day from next_due_date)::smallint
where due_day is null;

alter table public.recurring_bills
  alter column due_day set not null;

alter table public.recurring_bills
  add constraint recurring_bills_due_day_range
  check (due_day between 1 and 31);

create table public.recurring_bill_payments (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  bill_id uuid not null references public.recurring_bills (id) on delete cascade,
  due_date date not null,
  paid_on date not null,
  amount bigint not null,
  transaction_id uuid references public.transactions (id) on delete set null,
  created_by uuid not null references auth.users (id),
  created_at timestamptz not null default now(),
  constraint recurring_bill_payments_amount_positive check (amount > 0),
  constraint recurring_bill_payments_bill_due_unique unique (bill_id, due_date)
);

create index recurring_bill_payments_household_paid_idx
  on public.recurring_bill_payments (household_id, paid_on desc);

create index recurring_bill_payments_bill_id_idx
  on public.recurring_bill_payments (bill_id);

alter table public.recurring_bill_payments enable row level security;

revoke all on table public.recurring_bill_payments from anon, authenticated;
grant select on table public.recurring_bill_payments to authenticated;

create policy recurring_bill_payments_select
on public.recurring_bill_payments
for select
to authenticated
using (household_id in (select private.user_household_ids()));

create function private.next_monthly_due(current_due date, due_day smallint)
returns date
language plpgsql
immutable
set search_path = ''
as $$
declare
  next_month date;
  last_day integer;
begin
  next_month := (date_trunc('month', current_due) + interval '1 month')::date;
  last_day := extract(
    day from (next_month + interval '1 month' - interval '1 day')
  )::integer;

  return make_date(
    extract(year from next_month)::integer,
    extract(month from next_month)::integer,
    least(due_day, last_day)
  );
end;
$$;

create function private.pay_recurring_bill(
  bill_id uuid,
  expected_due_date date,
  paid_on date
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid;
  bill_row public.recurring_bills%rowtype;
  new_transaction_id uuid;
  new_due_date date;
begin
  current_user_id := (select auth.uid());

  if current_user_id is null then
    raise exception 'Kamu harus masuk dulu';
  end if;

  if paid_on is null then
    raise exception 'Tanggal pembayaran tidak valid';
  end if;

  select *
    into bill_row
  from public.recurring_bills
  where id = bill_id
  for update;

  if not found then
    raise exception 'Tagihan tidak ditemukan';
  end if;

  if bill_row.household_id not in (select private.user_household_ids()) then
    raise exception 'Tagihan tidak ditemukan';
  end if;

  if not bill_row.active then
    raise exception 'Tagihan ini sudah nonaktif';
  end if;

  if expected_due_date is distinct from bill_row.next_due_date then
    if exists (
      select 1
      from public.recurring_bill_payments payment
      where payment.bill_id = bill_row.id
        and payment.due_date = expected_due_date
    ) then
      return jsonb_build_object(
        'status', 'already_paid',
        'next_due_date', bill_row.next_due_date
      );
    end if;

    raise exception 'Tagihan sudah berubah. Muat ulang halaman.';
  end if;

  if exists (
    select 1
    from public.recurring_bill_payments payment
    where payment.bill_id = bill_row.id
      and payment.due_date = bill_row.next_due_date
  ) then
    return jsonb_build_object(
      'status', 'already_paid',
      'next_due_date', bill_row.next_due_date
    );
  end if;

  new_due_date := private.next_monthly_due(bill_row.next_due_date, bill_row.due_day);

  insert into public.transactions (
    household_id,
    category_id,
    type,
    amount,
    date,
    note,
    created_by
  )
  values (
    bill_row.household_id,
    bill_row.category_id,
    'expense',
    bill_row.amount,
    paid_on,
    bill_row.name,
    current_user_id
  )
  returning id into new_transaction_id;

  insert into public.recurring_bill_payments (
    household_id,
    bill_id,
    due_date,
    paid_on,
    amount,
    transaction_id,
    created_by
  )
  values (
    bill_row.household_id,
    bill_row.id,
    bill_row.next_due_date,
    paid_on,
    bill_row.amount,
    new_transaction_id,
    current_user_id
  );

  update public.recurring_bills
  set next_due_date = new_due_date
  where id = bill_row.id;

  return jsonb_build_object(
    'status', 'paid',
    'transaction_id', new_transaction_id,
    'next_due_date', new_due_date
  );
exception
  when unique_violation then
    return jsonb_build_object(
      'status', 'already_paid',
      'next_due_date', (
        select next_due_date
        from public.recurring_bills
        where id = bill_id
      )
    );
end;
$$;

create function public.pay_recurring_bill(
  bill_id uuid,
  expected_due_date date,
  paid_on date
)
returns jsonb
language sql
security invoker
set search_path = ''
as $$
  select private.pay_recurring_bill(bill_id, expected_due_date, paid_on);
$$;

revoke execute on function private.next_monthly_due(date, smallint) from public;
revoke execute on function private.pay_recurring_bill(uuid, date, date) from public;
revoke execute on function public.pay_recurring_bill(uuid, date, date) from public;

grant execute on function private.next_monthly_due(date, smallint) to authenticated;
grant execute on function private.pay_recurring_bill(uuid, date, date) to authenticated;
grant execute on function public.pay_recurring_bill(uuid, date, date) to authenticated;
