"use client";

import { useEffect, useState } from "react";
import { usePermissions } from "@/context/PermissionsContext";
import { useRateLimits, useBlockIP, useUnblockIP } from "@/hooks/useRateLimits";
import { IPBlock, IPBlockStatusFilter } from "@/lib/rate-limits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { AnimatedNumber, PageHeader, Reveal } from "@/components/motion";
import {
    ShieldAlert,
    Ban,
    Search,
    RefreshCw,
    Unlock,
    Loader2,
    Activity,
    Clock,
    ShieldX,
    Globe,
} from "lucide-react";

const PAGE_SIZE = 10;

function formatDate(value?: string) {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleString();
}

function statusFor(block: IPBlock) {
    if (block.unblocked_at) {
        return { label: "Unblocked", className: "bg-muted text-muted-foreground border-border" };
    }
    if (block.active) {
        return { label: "Active", className: "bg-red-500/15 text-red-600 border-red-500/25 dark:text-red-400" };
    }
    return { label: "Expired", className: "bg-amber-500/15 text-amber-600 border-amber-500/25 dark:text-amber-400" };
}

export default function RateLimitsPage() {
    const { hasPermission, isLoading } = usePermissions();

    if (isLoading) {
        return (
            <div className="flex h-[60vh] w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (!hasPermission("can_view_rate-limits")) {
        return (
            <div className="glass-surface mx-auto mt-16 max-w-md rounded-2xl border p-8 text-center">
                <span className="glass-pill mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl border text-muted-foreground">
                    <ShieldAlert className="h-6 w-6" />
                </span>
                <h1 className="text-lg font-semibold">Superadmin access required</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    Rate limiting controls are restricted to superadmin accounts.
                </p>
            </div>
        );
    }

    return <RateLimitsContent />;
}

function RateLimitsContent() {
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState<IPBlockStatusFilter>("");
    const [offset, setOffset] = useState(0);

    const [blockOpen, setBlockOpen] = useState(false);
    const [blockIPValue, setBlockIPValue] = useState("");
    const [blockReason, setBlockReason] = useState("");
    const [blockDuration, setBlockDuration] = useState(6);
    const [unblockTarget, setUnblockTarget] = useState<IPBlock | null>(null);

    useEffect(() => {
        const timer = setTimeout(() => {
            setSearch(searchInput.trim());
            setOffset(0);
        }, 400);
        return () => clearTimeout(timer);
    }, [searchInput]);

    const { data, isLoading, isFetching, isError, refetch } = useRateLimits({
        search: search || undefined,
        status,
        limit: PAGE_SIZE,
        offset,
    });
    const blockIP = useBlockIP();
    const unblockIP = useUnblockIP();

    const settings = data?.settings;
    const stats = data?.stats;
    const minBlockHours = settings?.min_block_duration_hours ?? 6;
    const total = data?.total ?? 0;
    const start = total === 0 ? 0 : offset + 1;
    const end = Math.min(offset + PAGE_SIZE, total);

    function handleBlockSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const ip = blockIPValue.trim();
        if (!ip) {
            return;
        }
        blockIP.mutate(
            {
                ip,
                reason: blockReason.trim() || undefined,
                duration_hours: blockDuration,
            },
            {
                onSuccess: () => {
                    setBlockOpen(false);
                    setBlockIPValue("");
                    setBlockReason("");
                    setBlockDuration(minBlockHours);
                },
            }
        );
    }

    return (
        <div className="space-y-6">
            <PageHeader
                icon={ShieldAlert}
                title="Rate Limiting"
                description="Per-IP request throttling, automatic blacklisting, and manual IP controls."
                actions={
                    <Button variant="destructive" onClick={() => setBlockOpen(true)}>
                        <Ban className="h-4 w-4" />
                        Block IP
                    </Button>
                }
            />

            <Reveal y={12} delay={0.03}>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                        icon={Activity}
                        label="Rate Limit"
                        value={`${settings?.requests_per_second ?? 10} req/s`}
                        hint={`Per IP, sliding ${settings?.window_seconds ?? 1}s window`}
                    />
                    <StatCard
                        icon={Clock}
                        label="Block Duration"
                        value={`${settings?.block_duration_hours ?? 6} hours`}
                        hint={`Minimum manual block: ${minBlockHours} hours`}
                    />
                    <StatCard
                        icon={ShieldX}
                        label="Active Blocks"
                        value={<AnimatedNumber value={stats?.active_blocks ?? 0} ariaLabel="Active blocks" />}
                        hint="IPs currently blacklisted"
                    />
                    <StatCard
                        icon={Ban}
                        label="Blocked Requests"
                        value={<AnimatedNumber value={stats?.blocked_requests ?? 0} ariaLabel="Blocked requests" />}
                        hint="Rejected since server start"
                    />
                </div>
            </Reveal>

            <Reveal y={12} delay={0.05}>
                <div className="glass-subtle flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3">
                    <div className="flex flex-1 flex-wrap items-center gap-2">
                        <div className="relative min-w-[220px] flex-1 max-w-sm">
                            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                placeholder="Search IP address..."
                                className="pl-9"
                                value={searchInput}
                                onChange={(event) => setSearchInput(event.target.value)}
                            />
                        </div>
                        <Select
                            value={status || "all"}
                            onValueChange={(value) => {
                                setStatus(value === "all" ? "" : (value as IPBlockStatusFilter));
                                setOffset(0);
                            }}
                        >
                            <SelectTrigger className="w-[160px]">
                                <SelectValue placeholder="All statuses" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All statuses</SelectItem>
                                <SelectItem value="active">Active</SelectItem>
                                <SelectItem value="expired">Expired</SelectItem>
                                <SelectItem value="unblocked">Unblocked</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="glass-pill inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground">
                            <Globe className="h-3.5 w-3.5" />
                            <AnimatedNumber value={stats?.tracked_ips ?? 0} ariaLabel="Tracked IPs" />
                            <span>tracked</span>
                        </span>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => void refetch()}
                            disabled={isFetching}
                        >
                            <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
                            Refresh
                        </Button>
                    </div>
                </div>
            </Reveal>

            <Reveal y={12} delay={0.08}>
                <div className="glass-surface w-full divide-y divide-border rounded-2xl border shadow-sm">
                    {isLoading ? (
                        <div className="space-y-4 p-6">
                            {Array.from({ length: 5 }).map((_, index) => (
                                <div key={index} className="flex items-center gap-4">
                                    <Skeleton className="h-8 w-28 rounded-lg" />
                                    <Skeleton className="h-4 w-16" />
                                    <Skeleton className="h-4 flex-1" />
                                    <Skeleton className="h-4 w-28" />
                                </div>
                            ))}
                        </div>
                    ) : isError ? (
                        <div className="p-8 text-center text-red-500">
                            Failed to load rate limit data. Please try again.
                        </div>
                    ) : !data?.data?.length ? (
                        <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
                            <span className="glass-pill flex size-12 items-center justify-center rounded-2xl border text-muted-foreground">
                                <ShieldAlert className="h-6 w-6" />
                            </span>
                            <div className="space-y-1">
                                <p className="font-medium text-foreground">No blocked IPs found.</p>
                                <p className="text-sm text-muted-foreground">
                                    IPs that exceed {settings?.requests_per_second ?? 10} requests per second will appear here.
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="w-full overflow-auto">
                            <table data-glass="table" className="w-full text-left text-sm">
                                <thead className="glass-subtle border-b border-border text-xs uppercase text-muted-foreground">
                                    <tr>
                                        <th className="px-6 py-4 font-medium">IP Address</th>
                                        <th className="px-6 py-4 font-medium">Status</th>
                                        <th className="px-6 py-4 font-medium">Reason</th>
                                        <th className="px-6 py-4 font-medium">Blocked At</th>
                                        <th className="px-6 py-4 font-medium">Expires At</th>
                                        <th className="px-6 py-4 font-medium">Blocked By</th>
                                        <th className="px-6 py-4 text-right font-medium">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {data.data.map((block) => {
                                        const statusInfo = statusFor(block);
                                        return (
                                            <tr key={block.id} className="transition-colors hover:bg-accent/40">
                                                <td className="px-6 py-4 font-mono text-xs font-medium text-foreground">
                                                    {block.ip}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <Badge variant="outline" className={statusInfo.className}>
                                                        {statusInfo.label}
                                                    </Badge>
                                                </td>
                                                <td className="max-w-[280px] px-6 py-4 text-muted-foreground">
                                                    <div className="truncate" title={block.reason}>
                                                        {block.reason || "—"}
                                                    </div>
                                                    {block.requests_per_second > 0 ? (
                                                        <div className="text-xs text-muted-foreground/80">
                                                            {block.requests_per_second} req/s observed
                                                        </div>
                                                    ) : null}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 text-muted-foreground">
                                                    {formatDate(block.blocked_at)}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 text-muted-foreground">
                                                    {block.unblocked_at
                                                        ? `Unblocked ${formatDate(block.unblocked_at)}`
                                                        : formatDate(block.blocked_until)}
                                                </td>
                                                <td className="px-6 py-4 text-muted-foreground">{block.blocked_by || "—"}</td>
                                                <td className="px-6 py-4 text-right">
                                                    {block.active ? (
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => setUnblockTarget(block)}
                                                        >
                                                            <Unlock className="h-4 w-4" />
                                                            Unblock
                                                        </Button>
                                                    ) : (
                                                        <span className="text-xs text-muted-foreground">—</span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 text-sm text-muted-foreground">
                        <span>
                            Showing {start}–{end} of {total}
                        </span>
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={offset === 0}
                                onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
                            >
                                Previous
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={offset + PAGE_SIZE >= total}
                                onClick={() => setOffset(offset + PAGE_SIZE)}
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                </div>
            </Reveal>

            <Dialog open={blockOpen} onOpenChange={setBlockOpen}>
                <DialogContent className="sm:max-w-[460px]">
                    <DialogHeader>
                        <DialogTitle>Block IP Address</DialogTitle>
                        <DialogDescription>
                            Manually blacklist an IP address. Blocks last at least {minBlockHours} hours.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleBlockSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="block-ip">IP Address</Label>
                            <Input
                                id="block-ip"
                                placeholder="203.0.113.10"
                                value={blockIPValue}
                                onChange={(event) => setBlockIPValue(event.target.value)}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="block-reason">Reason (optional)</Label>
                            <Input
                                id="block-reason"
                                placeholder="Suspicious traffic"
                                value={blockReason}
                                onChange={(event) => setBlockReason(event.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="block-duration">Duration (hours)</Label>
                            <Input
                                id="block-duration"
                                type="number"
                                min={minBlockHours}
                                value={blockDuration}
                                onChange={(event) => setBlockDuration(Number(event.target.value))}
                                required
                            />
                            <p className="text-xs text-muted-foreground">
                                Minimum duration is {minBlockHours} hours.
                            </p>
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setBlockOpen(false)}
                                disabled={blockIP.isPending}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" variant="destructive" disabled={blockIP.isPending}>
                                {blockIP.isPending ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        Blocking...
                                    </>
                                ) : (
                                    <>
                                        <Ban className="h-4 w-4" />
                                        Block IP
                                    </>
                                )}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <AlertDialog
                open={!!unblockTarget}
                onOpenChange={(open) => {
                    if (!open) setUnblockTarget(null);
                }}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Unblock this IP address?</AlertDialogTitle>
                        <AlertDialogDescription>
                            {unblockTarget?.ip} will be removed from the active blacklist and allowed to make
                            requests again immediately.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={unblockIP.isPending}>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            disabled={unblockIP.isPending}
                            onClick={(event) => {
                                event.preventDefault();
                                if (!unblockTarget) return;
                                unblockIP.mutate(unblockTarget.ip, {
                                    onSuccess: () => setUnblockTarget(null),
                                });
                            }}
                        >
                            {unblockIP.isPending ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    Unblocking...
                                </>
                            ) : (
                                <>
                                    <Unlock className="h-4 w-4" />
                                    Unblock IP
                                </>
                            )}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}

function StatCard({
    icon: Icon,
    label,
    value,
    hint,
}: {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    value: React.ReactNode;
    hint: string;
}) {
    return (
        <div className="glass-surface rounded-2xl border p-5">
            <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</span>
                <span className="glass-pill flex size-9 items-center justify-center rounded-xl border text-primary">
                    <Icon className="h-4 w-4" />
                </span>
            </div>
            <div className="mt-3 text-2xl font-semibold tracking-tight text-foreground">{value}</div>
            <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
        </div>
    );
}
