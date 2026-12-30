export const MORE_PATHS = [
  "/lainnya",
  "/tagihan",
  "/belanja",
  "/kategori",
  "/checkup",
  "/amplop",
  "/dana-darurat",
  "/utang",
  "/kekayaan",
  "/proyeksi",
] as const;

export function isMorePath(pathname: string) {
  return MORE_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}
