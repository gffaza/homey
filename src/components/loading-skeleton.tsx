import { Skeleton } from "@/components/ui/skeleton";

export function LoadingSkeleton() {
  return (
    <div
      className="flex flex-col gap-4 px-4 py-4"
      aria-busy="true"
      aria-live="polite"
      aria-label="Memuat"
    >
      <Skeleton className="h-7 w-36" />
      <Skeleton className="h-24 w-full rounded-xl" />
      <Skeleton className="h-16 w-full rounded-xl" />
      <Skeleton className="h-16 w-full rounded-xl" />
      <Skeleton className="h-16 w-full rounded-xl" />
    </div>
  );
}
