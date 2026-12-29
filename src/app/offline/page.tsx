import Link from "next/link";

export default function OfflinePage() {
  return (
    <div className="mx-auto flex min-h-svh w-full max-w-[480px] flex-col justify-center px-4 py-8">
      <h1 className="text-xl font-semibold tracking-tight">Kamu sedang offline</h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Homey butuh koneksi internet untuk memuat data rumah tangga. Coba lagi
        setelah jaringan kembali.
      </p>
      <Link
        href="/"
        className="mt-6 flex min-h-11 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
      >
        Coba lagi
      </Link>
    </div>
  );
}
