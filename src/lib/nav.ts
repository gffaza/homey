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

export const RETURN_PATHS = ["/", "/lainnya", "/transaksi", "/reminder"] as const;

export type ReturnPath = (typeof RETURN_PATHS)[number];

export function isMorePath(pathname: string) {
  return MORE_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

export function resolveReturnPath(value: string | null | undefined): ReturnPath {
  if (
    value === "/" ||
    value === "/lainnya" ||
    value === "/transaksi" ||
    value === "/reminder"
  ) {
    return value;
  }

  return "/lainnya";
}

export function withDari(href: string, dari: string | null | undefined) {
  const returnPath = resolveReturnPath(dari);
  if (returnPath === "/lainnya") {
    return href;
  }

  const url = new URL(href, "http://homey.local");
  url.searchParams.set("dari", returnPath);
  return `${url.pathname}${url.search}`;
}
