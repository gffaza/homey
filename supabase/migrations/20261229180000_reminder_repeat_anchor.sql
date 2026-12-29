-- Pengingat bulanan/tahunan perlu mengingat tanggal asal.
-- 31 Januari menjadi 28/29 Februari, lalu kembali ke 31 di bulan berikutnya.

alter table public.reminders
  add column repeat_day smallint,
  add column repeat_month smallint;

update public.reminders
set
  repeat_day = extract(day from (due_at at time zone 'Asia/Jakarta'))::smallint,
  repeat_month = extract(month from (due_at at time zone 'Asia/Jakarta'))::smallint
where repeat_day is null;

alter table public.reminders
  alter column repeat_day set not null,
  alter column repeat_month set not null;

alter table public.reminders
  add constraint reminders_repeat_day_range check (repeat_day between 1 and 31),
  add constraint reminders_repeat_month_range check (repeat_month between 1 and 12);
