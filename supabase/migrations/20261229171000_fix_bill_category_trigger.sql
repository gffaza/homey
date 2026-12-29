-- Trigger kategori memeriksa NEW.type. Tabel recurring_bills tidak punya kolom itu,
-- jadi insert/update tagihan gagal. Pisahkan pengecekan per tabel.

create or replace function private.enforce_category_type()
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

  if tg_table_name = 'transactions' then
    if category_type <> new.type then
      raise exception 'Jenis kategori harus sama dengan jenis transaksi';
    end if;
  end if;

  if tg_table_name = 'recurring_bills' then
    if category_type <> 'expense' then
      raise exception 'Tagihan rutin harus memakai kategori pengeluaran';
    end if;
  end if;

  return new;
end;
$$;
