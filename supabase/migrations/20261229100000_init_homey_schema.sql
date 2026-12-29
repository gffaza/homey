-- Homey: skema awal rumah tangga, keuangan, reminder, dan daftar belanja.
-- Uang disimpan sebagai bigint rupiah. Tanggal kalender diinterpretasikan di aplikasi
-- dengan zona waktu Asia/Jakarta.

create schema if not exists private;

revoke all on schema private from public;
grant usage on schema private to authenticated;

-- ---------------------------------------------------------------------------
-- Enum
-- ---------------------------------------------------------------------------

create type public.household_role as enum ('owner', 'member');
create type public.transaction_type as enum ('income', 'expense');
create type public.bill_frequency as enum ('weekly', 'monthly', 'yearly');
create type public.reminder_repeat as enum ('none', 'daily', 'weekly', 'monthly', 'yearly');
create type public.invite_status as enum ('pending', 'accepted', 'revoked', 'expired');

-- ---------------------------------------------------------------------------
-- Tabel
-- ---------------------------------------------------------------------------

create table public.households (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_by uuid not null references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint households_name_length check (char_length(btrim(name)) between 1 and 80)
);

create table public.household_members (
  household_id uuid not null references public.households (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.household_role not null,
  created_at timestamptz not null default now(),
  primary key (household_id, user_id),
  constraint household_members_one_household_per_user unique (user_id)
);

create table public.invites (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  code text not null,
  invited_by uuid not null references auth.users (id),
  email text,
  status public.invite_status not null default 'pending',
  expires_at timestamptz not null default (now() + interval '7 days'),
  accepted_by uuid references auth.users (id),
  accepted_at timestamptz,
  created_at timestamptz not null default now(),
  constraint invites_code_unique unique (code),
  constraint invites_code_length check (char_length(btrim(code)) between 6 and 64)
);

create table public.category_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type public.transaction_type not null,
  sort_order integer not null,
  constraint category_templates_name_type_unique unique (name, type)
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  name text not null,
  type public.transaction_type not null,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint categories_name_length check (char_length(btrim(name)) between 1 and 40),
  constraint categories_household_type_name_unique unique (household_id, type, name),
  constraint categories_id_household_unique unique (id, household_id)
);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  category_id uuid not null,
  type public.transaction_type not null,
  amount bigint not null,
  date date not null,
  note text,
  created_by uuid not null references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint transactions_amount_positive check (amount > 0),
  constraint transactions_note_length check (note is null or char_length(note) <= 280),
  constraint transactions_category_household_fk
    foreign key (category_id, household_id)
    references public.categories (id, household_id)
);

create table public.recurring_bills (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  category_id uuid not null,
  name text not null,
  amount bigint not null,
  frequency public.bill_frequency not null default 'monthly',
  next_due_date date not null,
  active boolean not null default true,
  created_by uuid not null references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint recurring_bills_amount_positive check (amount > 0),
  constraint recurring_bills_name_length check (char_length(btrim(name)) between 1 and 80),
  constraint recurring_bills_category_household_fk
    foreign key (category_id, household_id)
    references public.categories (id, household_id)
);

create table public.reminders (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  title text not null,
  due_at timestamptz not null,
  repeat public.reminder_repeat not null default 'none',
  done_at timestamptz,
  created_by uuid not null references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint reminders_title_length check (char_length(btrim(title)) between 1 and 120)
);

create table public.shopping_items (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  name text not null,
  quantity text,
  note text,
  is_purchased boolean not null default false,
  created_by uuid not null references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint shopping_items_name_length check (char_length(btrim(name)) between 1 and 80),
  constraint shopping_items_quantity_length check (quantity is null or char_length(quantity) <= 40),
  constraint shopping_items_note_length check (note is null or char_length(note) <= 280)
);

-- ---------------------------------------------------------------------------
-- Index
-- ---------------------------------------------------------------------------

create index household_members_household_id_idx
  on public.household_members (household_id);

create index invites_household_id_idx
  on public.invites (household_id);

create index invites_household_status_idx
  on public.invites (household_id, status);

create index categories_household_id_idx
  on public.categories (household_id);

create index transactions_household_date_idx
  on public.transactions (household_id, date desc);

create index transactions_household_type_date_idx
  on public.transactions (household_id, type, date desc);

create index transactions_category_id_idx
  on public.transactions (category_id);

create index transactions_created_by_idx
  on public.transactions (created_by);

create index recurring_bills_household_due_idx
  on public.recurring_bills (household_id, next_due_date)
  where active;

create index reminders_household_due_idx
  on public.reminders (household_id, due_at)
  where done_at is null;

create index shopping_items_household_created_idx
  on public.shopping_items (household_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Helper
-- ---------------------------------------------------------------------------

create function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger households_set_updated_at
before update on public.households
for each row execute function private.set_updated_at();

create trigger categories_set_updated_at
before update on public.categories
for each row execute function private.set_updated_at();

create trigger transactions_set_updated_at
before update on public.transactions
for each row execute function private.set_updated_at();

create trigger recurring_bills_set_updated_at
before update on public.recurring_bills
for each row execute function private.set_updated_at();

create trigger reminders_set_updated_at
before update on public.reminders
for each row execute function private.set_updated_at();

create trigger shopping_items_set_updated_at
before update on public.shopping_items
for each row execute function private.set_updated_at();

create function private.enforce_category_type()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  category_type public.transaction_type;
begin
  select c.type
    into category_type
  from public.categories c
  where c.id = new.category_id
    and c.household_id = new.household_id;

  if category_type is null then
    raise exception 'Kategori tidak ditemukan di rumah tangga ini';
  end if;

  if tg_table_name = 'transactions' and category_type <> new.type then
    raise exception 'Jenis kategori harus sama dengan jenis transaksi';
  end if;

  if tg_table_name = 'recurring_bills' and category_type <> 'expense' then
    raise exception 'Tagihan rutin harus memakai kategori pengeluaran';
  end if;

  return new;
end;
$$;

create trigger transactions_enforce_category_type
before insert or update of category_id, type, household_id
on public.transactions
for each row execute function private.enforce_category_type();

create trigger recurring_bills_enforce_category_type
before insert or update of category_id, household_id
on public.recurring_bills
for each row execute function private.enforce_category_type();

-- Fungsi ini membaca household_members sebagai pemilik fungsi (bypass RLS),
-- jadi policy di household_members tidak perlu membaca tabel itu sendiri.
create function private.user_household_ids()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select household_id
  from public.household_members
  where user_id = (select auth.uid());
$$;

create function private.is_household_owner(target_household_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.household_members
    where household_id = target_household_id
      and user_id = (select auth.uid())
      and role = 'owner'
  );
$$;

revoke execute on function private.user_household_ids() from public;
revoke execute on function private.is_household_owner(uuid) from public;
grant execute on function private.user_household_ids() to authenticated;
grant execute on function private.is_household_owner(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Seed kategori umum Indonesia
-- ---------------------------------------------------------------------------

insert into public.category_templates (name, type, sort_order) values
  ('Gaji', 'income', 10),
  ('Bonus', 'income', 20),
  ('Usaha', 'income', 30),
  ('Hadiah', 'income', 40),
  ('Lainnya', 'income', 50),
  ('Makanan', 'expense', 10),
  ('Transportasi', 'expense', 20),
  ('Rumah', 'expense', 30),
  ('Listrik & Air', 'expense', 40),
  ('Internet', 'expense', 50),
  ('Kesehatan', 'expense', 60),
  ('Pendidikan', 'expense', 70),
  ('Belanja', 'expense', 80),
  ('Hiburan', 'expense', 90),
  ('Cicilan', 'expense', 100),
  ('Lainnya', 'expense', 110);

create function private.seed_household_categories()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.categories (household_id, name, type, sort_order)
  select new.id, template.name, template.type, template.sort_order
  from public.category_templates template
  order by template.type, template.sort_order;

  return new;
end;
$$;

create trigger households_seed_categories
after insert on public.households
for each row execute function private.seed_household_categories();

-- ---------------------------------------------------------------------------
-- RLS dan grant
-- ---------------------------------------------------------------------------

alter table public.households enable row level security;
alter table public.household_members enable row level security;
alter table public.invites enable row level security;
alter table public.category_templates enable row level security;
alter table public.categories enable row level security;
alter table public.transactions enable row level security;
alter table public.recurring_bills enable row level security;
alter table public.reminders enable row level security;
alter table public.shopping_items enable row level security;

revoke all on table public.households from anon, authenticated;
revoke all on table public.household_members from anon, authenticated;
revoke all on table public.invites from anon, authenticated;
revoke all on table public.category_templates from anon, authenticated;
revoke all on table public.categories from anon, authenticated;
revoke all on table public.transactions from anon, authenticated;
revoke all on table public.recurring_bills from anon, authenticated;
revoke all on table public.reminders from anon, authenticated;
revoke all on table public.shopping_items from anon, authenticated;

grant select, insert, update, delete on table public.households to authenticated;
grant select, insert, update, delete on table public.household_members to authenticated;
grant select, insert, update, delete on table public.invites to authenticated;
grant select on table public.category_templates to authenticated;
grant select, insert, update, delete on table public.categories to authenticated;
grant select, insert, update, delete on table public.transactions to authenticated;
grant select, insert, update, delete on table public.recurring_bills to authenticated;
grant select, insert, update, delete on table public.reminders to authenticated;
grant select, insert, update, delete on table public.shopping_items to authenticated;

-- households
create policy households_select
on public.households
for select
to authenticated
using (
  id in (select private.user_household_ids())
  or created_by = (select auth.uid())
);

create policy households_insert
on public.households
for insert
to authenticated
with check (created_by = (select auth.uid()));

create policy households_update
on public.households
for update
to authenticated
using (id in (select private.user_household_ids()))
with check (id in (select private.user_household_ids()));

create policy households_delete
on public.households
for delete
to authenticated
using ((select private.is_household_owner(id)));

-- household_members: jangan query tabel ini dari policy-nya sendiri.
create policy household_members_select
on public.household_members
for select
to authenticated
using (household_id in (select private.user_household_ids()));

create policy household_members_insert
on public.household_members
for insert
to authenticated
with check (
  (
    user_id = (select auth.uid())
    and role = 'owner'
    and exists (
      select 1
      from public.households h
      where h.id = household_id
        and h.created_by = (select auth.uid())
    )
  )
  or (select private.is_household_owner(household_id))
);

create policy household_members_update
on public.household_members
for update
to authenticated
using ((select private.is_household_owner(household_id)))
with check ((select private.is_household_owner(household_id)));

create policy household_members_delete
on public.household_members
for delete
to authenticated
using (
  user_id = (select auth.uid())
  or (select private.is_household_owner(household_id))
);

-- invites
create policy invites_select
on public.invites
for select
to authenticated
using (household_id in (select private.user_household_ids()));

create policy invites_insert
on public.invites
for insert
to authenticated
with check (
  household_id in (select private.user_household_ids())
  and invited_by = (select auth.uid())
);

create policy invites_update
on public.invites
for update
to authenticated
using (household_id in (select private.user_household_ids()))
with check (household_id in (select private.user_household_ids()));

create policy invites_delete
on public.invites
for delete
to authenticated
using (household_id in (select private.user_household_ids()));

-- category_templates: katalog hanya-baca
create policy category_templates_select
on public.category_templates
for select
to authenticated
using (true);

-- categories
create policy categories_select
on public.categories
for select
to authenticated
using (household_id in (select private.user_household_ids()));

create policy categories_insert
on public.categories
for insert
to authenticated
with check (household_id in (select private.user_household_ids()));

create policy categories_update
on public.categories
for update
to authenticated
using (household_id in (select private.user_household_ids()))
with check (household_id in (select private.user_household_ids()));

create policy categories_delete
on public.categories
for delete
to authenticated
using (household_id in (select private.user_household_ids()));

-- transactions
create policy transactions_select
on public.transactions
for select
to authenticated
using (household_id in (select private.user_household_ids()));

create policy transactions_insert
on public.transactions
for insert
to authenticated
with check (
  household_id in (select private.user_household_ids())
  and created_by = (select auth.uid())
);

create policy transactions_update
on public.transactions
for update
to authenticated
using (household_id in (select private.user_household_ids()))
with check (household_id in (select private.user_household_ids()));

create policy transactions_delete
on public.transactions
for delete
to authenticated
using (household_id in (select private.user_household_ids()));

-- recurring_bills
create policy recurring_bills_select
on public.recurring_bills
for select
to authenticated
using (household_id in (select private.user_household_ids()));

create policy recurring_bills_insert
on public.recurring_bills
for insert
to authenticated
with check (
  household_id in (select private.user_household_ids())
  and created_by = (select auth.uid())
);

create policy recurring_bills_update
on public.recurring_bills
for update
to authenticated
using (household_id in (select private.user_household_ids()))
with check (household_id in (select private.user_household_ids()));

create policy recurring_bills_delete
on public.recurring_bills
for delete
to authenticated
using (household_id in (select private.user_household_ids()));

-- reminders
create policy reminders_select
on public.reminders
for select
to authenticated
using (household_id in (select private.user_household_ids()));

create policy reminders_insert
on public.reminders
for insert
to authenticated
with check (
  household_id in (select private.user_household_ids())
  and created_by = (select auth.uid())
);

create policy reminders_update
on public.reminders
for update
to authenticated
using (household_id in (select private.user_household_ids()))
with check (household_id in (select private.user_household_ids()));

create policy reminders_delete
on public.reminders
for delete
to authenticated
using (household_id in (select private.user_household_ids()));

-- shopping_items
create policy shopping_items_select
on public.shopping_items
for select
to authenticated
using (household_id in (select private.user_household_ids()));

create policy shopping_items_insert
on public.shopping_items
for insert
to authenticated
with check (
  household_id in (select private.user_household_ids())
  and created_by = (select auth.uid())
);

create policy shopping_items_update
on public.shopping_items
for update
to authenticated
using (household_id in (select private.user_household_ids()))
with check (household_id in (select private.user_household_ids()));

create policy shopping_items_delete
on public.shopping_items
for delete
to authenticated
using (household_id in (select private.user_household_ids()));
