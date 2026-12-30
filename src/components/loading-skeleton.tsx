import { Skeleton } from "@/components/ui/skeleton";

export function LoadingSkeleton({ title }: { title?: string }) {
  return (
    <div
      className="flex flex-col gap-4 px-4 py-4"
      aria-busy="true"
      aria-live="polite"
      aria-label={title ? `Memuat ${title}` : "Memuat"}
    >
      {title ? (
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
      ) : (
        <Skeleton className="h-7 w-36" />
      )}
      <Skeleton className="h-24 w-full rounded-xl" />
      <Skeleton className="h-16 w-full rounded-xl" />
      <Skeleton className="h-16 w-full rounded-xl" />
      <Skeleton className="h-16 w-full rounded-xl" />
    </div>
  );
}
