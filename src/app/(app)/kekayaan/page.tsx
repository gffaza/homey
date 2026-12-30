import { Suspense } from "react";

import { LoadingSkeleton } from "@/components/loading-skeleton";
import { PageBack } from "@/components/page-back";
import { WealthBoard } from "@/features/wealth/wealth-board";
import { getWealthOverview } from "@/features/wealth/data";
import { connection } from "next/server";

async function KekayaanContent() {
  await connection();
  const overview = await getWealthOverview();

  return (
    <div className="px-4 py-4">
      <PageBack />
      <WealthBoard
        position={overview.position}
        accounts={overview.accounts}
        snapshots={overview.snapshots}
        settings={overview.settings}
        emergencyBalance={overview.emergencyBalance}
      />
    </div>
  );
}

export default function KekayaanPage() {
  return (
    <Suspense fallback={<LoadingSkeleton title="Kekayaan bersih" />}>
      <KekayaanContent />
    </Suspense>
  );
}
