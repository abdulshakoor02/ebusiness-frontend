import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardLoading() {
    return (
        <div
            data-slot="dashboard-loading"
            aria-busy="true"
            aria-live="polite"
            className="animate-in fade-in duration-500 flex w-full flex-col gap-6"
        >
            <span className="sr-only">Loading module...</span>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div className="space-y-2.5">
                    <Skeleton className="h-7 w-48 rounded-lg" />
                    <Skeleton className="h-4 w-72 max-w-full rounded-md" />
                </div>
                <Skeleton className="h-9 w-32 rounded-lg" />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {Array.from({ length: 4 }).map((_, index) => (
                    <div key={index} className="glass-surface rounded-2xl border p-5">
                        <div className="flex items-center justify-between gap-3">
                            <Skeleton className="h-4 w-24 rounded-md" />
                            <Skeleton className="size-9 rounded-xl" />
                        </div>
                        <Skeleton className="mt-4 h-8 w-28 rounded-lg" />
                        <Skeleton className="mt-2 h-3.5 w-36 rounded-md" />
                    </div>
                ))}
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
                <div className="glass-surface rounded-2xl border p-5 lg:col-span-2">
                    <Skeleton className="h-5 w-40 rounded-md" />
                    <Skeleton className="mt-2 h-3.5 w-56 rounded-md" />
                    <div className="mt-6 flex h-56 items-end gap-3">
                        {[45, 65, 52, 78, 60, 88, 70].map((height, index) => (
                            <Skeleton
                                key={index}
                                className="w-full rounded-t-lg"
                                style={{ height: `${height}%` }}
                            />
                        ))}
                    </div>
                </div>
                <div className="glass-surface rounded-2xl border p-5">
                    <Skeleton className="h-5 w-32 rounded-md" />
                    <Skeleton className="mt-2 h-3.5 w-44 rounded-md" />
                    <div className="mt-6 space-y-3.5">
                        {Array.from({ length: 5 }).map((_, index) => (
                            <div key={index} className="flex items-center gap-3">
                                <Skeleton className="size-9 shrink-0 rounded-full" />
                                <div className="flex-1 space-y-2">
                                    <Skeleton className="h-3.5 w-3/4 rounded-md" />
                                    <Skeleton className="h-3 w-1/2 rounded-md" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
