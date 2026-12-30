import { type NextRequest } from "next/server";

import { getMonthExportRows } from "@/features/dashboard/data";
import { requireHouseholdMembership } from "@/lib/auth/session";
import { buildCsv, csvDownloadBody } from "@/lib/csv";
import {
  currentMonthInJakarta,
  isMonthValue,
} from "@/lib/dates";
import { connection } from "next/server";

export async function GET(request: NextRequest) {
  await connection();
  await requireHouseholdMembership();

  const monthParam = request.nextUrl.searchParams.get("bulan") ?? "";
  const month = isMonthValue(monthParam) ? monthParam : currentMonthInJakarta();
  const rows = await getMonthExportRows(month);
  const csv = buildCsv([
    ["Tanggal", "Jenis", "Kategori", "Kelompok", "Jumlah", "Catatan", "Dicatat oleh"],
    ...rows.map((row) => [
      row.date,
      row.typeLabel,
      row.categoryName,
      row.bucketLabel,
      String(row.amount),
      row.note,
      row.recordedBy,
    ]),
  ]);

  return new Response(csvDownloadBody(csv), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="homey-transaksi-${month}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
