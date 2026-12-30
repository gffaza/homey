import { Suspense } from "react";

import { LoadingSkeleton } from "@/components/loading-skeleton";
import { PageBack } from "@/components/page-back";
import { ProjectionBoard } from "@/features/projection/projection-board";
import { getYearProjection } from "@/features/projection/data";
import { currentYearInJakarta, isYearValue } from "@/lib/dates";
import { connection } from "next/server";

async function ProyeksiContent({
  searchParams,
}: {
  searchParams: Promise<{ tahun?: string | string[] }>;
}) {
  await connection();
  const params = await searchParams;
  const yearParam = typeof params.tahun === "string" ? params.tahun : "";
  const year = isYearValue(yearParam) ? Number(yearParam) : currentYearInJakarta();
  const projection = await getYearProjection(year);

  return (
    <div className="px-4 py-4">
      <PageBack />
      <ProjectionBoard projection={projection} />
    </div>
  );
}

export default function ProyeksiPage({
  searchParams,
}: {
  searchParams: Promise<{ tahun?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<LoadingSkeleton title="Proyeksi tahunan" />}>
      <ProyeksiContent searchParams={searchParams} />
    </Suspense>
  );
}
