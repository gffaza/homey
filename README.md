# Homey

Aplikasi web mobile-first untuk keuangan dan keseharian rumah tangga.

Spesifikasi produk ada di [`docs/PRD.md`](docs/PRD.md).

## Menjalankan secara lokal

1. Pasang dependensi:

```bash
npm install
```

2. Salin variabel lingkungan, lalu isi nilai dari dashboard Supabase:

```bash
cp .env.example .env.local
```

3. Jalankan server pengembangan:

```bash
npm run dev
```

Unit test perhitungan tanggal:

```bash
npm test
```

Buka [http://localhost:3000](http://localhost:3000).

Untuk auth lokal, salin kunci publishable dari `npx supabase status` ke `.env.local`. Email atur ulang kata sandi muncul di Mailpit: [http://127.0.0.1:54324](http://127.0.0.1:54324).

PWA dan notifikasi membutuhkan kunci tambahan di `.env.local`:

- `NEXT_PUBLIC_VAPID_PUBLIC_KEY` dan `VAPID_PRIVATE_KEY` dari `npx web-push generate-vapid-keys`
- `SUPABASE_SERVICE_ROLE_KEY` hanya di server, untuk cron
- `CRON_SECRET` untuk melindungi `/api/cron/harian`

Cron Vercel berjalan setiap hari jam 00.00 UTC (07.00 WIB). Uji lokal:

```bash
curl -H "Authorization: Bearer $CRON_SECRET" http://localhost:3000/api/cron/harian
```

## Database lokal

Pastikan Docker atau runtime kontainer yang kompatibel sedang berjalan.

```bash
npm run db:start
npm run db:reset
npm run db:types
```

`db:reset` menerapkan ulang semua file di `supabase/migrations`. `db:types` menulis tipe TypeScript ke `src/lib/database.types.ts`.

Untuk mendorong migrasi ke project hosted:

```bash
npx supabase login
npx supabase link
npx supabase db push --remote
npx supabase gen types --lang typescript --schema public --remote > src/lib/database.types.ts
```

## Struktur folder

- `src/app` — rute dan layout App Router
- `src/components` — komponen UI bersama, termasuk shadcn/ui
- `src/features` — modul fitur (auth, transaksi, belanja, dan lainnya)
- `src/lib` — utilitas, klien Supabase, dan helper bersama
