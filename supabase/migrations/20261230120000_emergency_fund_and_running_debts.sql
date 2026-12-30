-- Dana darurat dan utang berjalan.
-- Saldo cadangan serta sisa utang adalah stok, terpisah dari arus kas bulan ini.
-- Tagihan rutin tetap untuk jatuh tempo; sisa SPaylater dicatat di running_debts.

create table public.emergency_funds (
  household_id uuid primary key references public.households (id) on delete cascade,
  balance bigint not null default 0,
  target_months integer not null default 6,
  updated_by uuid not null references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint emergency_funds_balance_non_negative check (balance >= 0),
  constraint emergency_funds_balance_max check (balance <= 999999999999),
  constraint emergency_funds_target_months_range check (target_months between 3 and 12)
);

create table public.running_debts (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  name text not null,
  remaining_amount bigint not null,
  monthly_installment bigint,
  is_active boolean not null default true,
  created_by uuid not null references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint running_debts_name_length check (char_length(btrim(name)) between 1 and 80),
  constraint running_debts_remaining_non_negative check (remaining_amount >= 0),
  constraint running_debts_remaining_max check (remaining_amount <= 999999999999),
  constraint running_debts_installment_positive check (
    monthly_installment is null
    or (monthly_installment > 0 and monthly_installment <= 999999999999)
  )
);

create index running_debts_household_active_idx
  on public.running_debts (household_id, is_active, name);

create trigger emergency_funds_set_updated_at
before update on public.emergency_funds
for each row execute function private.set_updated_at();

create trigger running_debts_set_updated_at
before update on public.running_debts
for each row execute function private.set_updated_at();

alter table public.emergency_funds enable row level security;
alter table public.running_debts enable row level security;

revoke all on table public.emergency_funds from anon, authenticated;
revoke all on table public.running_debts from anon, authenticated;

grant select, insert, update, delete on table public.emergency_funds to authenticated;
grant select, insert, update, delete on table public.running_debts to authenticated;

create policy emergency_funds_select
on public.emergency_funds
for select
to authenticated
using (household_id in (select private.user_household_ids()));

create policy emergency_funds_insert
on public.emergency_funds
for insert
to authenticated
with check (
  household_id in (select private.user_household_ids())
  and updated_by = (select auth.uid())
);

create policy emergency_funds_update
on public.emergency_funds
for update
to authenticated
using (household_id in (select private.user_household_ids()))
with check (
  household_id in (select private.user_household_ids())
  and updated_by = (select auth.uid())
);

create policy emergency_funds_delete
on public.emergency_funds
for delete
to authenticated
using (household_id in (select private.user_household_ids()));

create policy running_debts_select
on public.running_debts
for select
to authenticated
using (household_id in (select private.user_household_ids()));

create policy running_debts_insert
on public.running_debts
for insert
to authenticated
with check (
  household_id in (select private.user_household_ids())
  and created_by = (select auth.uid())
);

create policy running_debts_update
on public.running_debts
for update
to authenticated
using (household_id in (select private.user_household_ids()))
with check (household_id in (select private.user_household_ids()));

create policy running_debts_delete
on public.running_debts
for delete
to authenticated
using (household_id in (select private.user_household_ids()));
