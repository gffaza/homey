-- Template amplop anggaran per rumah tangga.
-- Persen disimpan sebagai basis point (100% = 10000) agar tidak memakai pecahan.
-- Jatah bulan dihitung dari pemasukan bulan itu, bukan dari saldo kas.

create table public.envelope_templates (
  household_id uuid primary key references public.households (id) on delete cascade,
  living_bps integer not null default 5000,
  wants_bps integer not null default 2000,
  future_bps integer not null default 3000,
  updated_by uuid not null references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint envelope_templates_living_bps_range check (living_bps between 0 and 10000),
  constraint envelope_templates_wants_bps_range check (wants_bps between 0 and 10000),
  constraint envelope_templates_future_bps_range check (future_bps between 0 and 10000),
  constraint envelope_templates_bps_total check (living_bps + wants_bps + future_bps = 10000),
  constraint envelope_templates_whole_percent check (
    living_bps % 100 = 0
    and wants_bps % 100 = 0
    and future_bps % 100 = 0
  )
);

create trigger envelope_templates_set_updated_at
before update on public.envelope_templates
for each row execute function private.set_updated_at();

alter table public.envelope_templates enable row level security;

revoke all on table public.envelope_templates from anon, authenticated;

grant select, insert, update, delete on table public.envelope_templates to authenticated;

create policy envelope_templates_select
on public.envelope_templates
for select
to authenticated
using (household_id in (select private.user_household_ids()));

create policy envelope_templates_insert
on public.envelope_templates
for insert
to authenticated
with check (
  household_id in (select private.user_household_ids())
  and updated_by = (select auth.uid())
);

create policy envelope_templates_update
on public.envelope_templates
for update
to authenticated
using (household_id in (select private.user_household_ids()))
with check (
  household_id in (select private.user_household_ids())
  and updated_by = (select auth.uid())
);

create policy envelope_templates_delete
on public.envelope_templates
for delete
to authenticated
using (household_id in (select private.user_household_ids()));
