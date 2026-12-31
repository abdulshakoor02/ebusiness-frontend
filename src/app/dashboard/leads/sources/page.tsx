"use client";

import { useState } from "react";
import { useLeadSources, useDeleteLeadSource } from "@/hooks/useLeads";
import { LeadSource } from "@/lib/schemas";
import { Plus, Search, MoreHorizontal, Pencil, Trash2, Loader2, Share2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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

import { LeadSourceFormModal } from "./components/LeadSourceForm";

/** Glass skeleton that mirrors the lead sources table while loading. */
function SourcesTableSkeleton() {
    return (
        <div role="status" aria-busy="true" aria-label="Loading lead sources">
            <div className="glass-subtle flex items-center gap-6 border-b border-border px-4 py-3">
                <Skeleton className="h-3.5 w-40" />
                <Skeleton className="h-3.5 w-64" />
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="ml-auto h-7 w-7 rounded-md" />
            </div>
            <div className="divide-y divide-border">
                {Array.from({ length: 5 }).map((_, row) => (
                    <div key={row} className="flex items-center gap-6 px-4 py-3.5">
                        <Skeleton className="h-4 w-40" />
                        <Skeleton className="h-3.5 w-64" />
                        <Skeleton className="h-3.5 w-24" />
                        <Skeleton className="ml-auto h-7 w-7 rounded-md" />
                    </div>
                ))}
            </div>
            <span className="sr-only">Loading lead sources…</span>
        </div>
    );
}

export default function LeadSourcesPage() {
    const { data, isLoading } = useLeadSources();
    const deleteSource = useDeleteLeadSource();

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [selectedSource, setSelectedSource] = useState<LeadSource | undefined>();

    // Delete Confirmation State
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [sourceToDelete, setSourceToDelete] = useState<string | null>(null);

    const sources = data?.data || [];
    const totalSources = data?.total ?? sources.length;

    const handleCreateNew = () => {
        setSelectedSource(undefined);
        setIsFormOpen(true);
    };

    const handleEdit = (source: LeadSource) => {
        setSelectedSource(source);
        setIsFormOpen(true);
    };

    const confirmDelete = (id: string) => {
        setSourceToDelete(id);
        setIsDeleteDialogOpen(true);
    };

    const executeDelete = () => {
        if (sourceToDelete) {
            deleteSource.mutate(sourceToDelete, {
                onSuccess: () => {
                    setIsDeleteDialogOpen(false);
                    setSourceToDelete(null);
                }
            });
        }
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="Lead Sources"
                description="Manage origination sources for your leads."
                icon={Share2}
                actions={
                    <Button onClick={handleCreateNew}>
                        <Plus className="mr-2 h-4 w-4" /> Add Source
                    </Button>
                }
            />

            <Reveal once y={12}>
                <div data-glass="table-panel" className="glass-surface overflow-hidden rounded-2xl border shadow-sm">
                    <Reveal once y={8} delay={0.06}>
                        <div data-glass="toolbar" className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-muted/30 p-4">
                            <div className="relative w-full max-w-sm">
                                <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" aria-hidden="true" />
                                <Input
                                    placeholder="Filter sources (UI Only)..."
                                    aria-label="Filter lead sources"
                                    className="pl-9"
                                />
                            </div>
                            {!isLoading ? (
                                <Badge variant="secondary" className="shrink-0 px-2.5 py-1 text-xs font-medium text-muted-foreground">
                                    <AnimatedNumber
                                        value={totalSources}
                                        suffix=" sources"
                                        ariaLabel={`${totalSources} sources`}
                                    />
                                </Badge>
                            ) : null}
                        </div>
                    </Reveal>

                    {isLoading ? (
                        <SourcesTableSkeleton />
                    ) : sources.length === 0 ? (
                        <div className="flex flex-col items-center justify-center gap-3 px-4 py-12 text-center text-muted-foreground">
                            <span className="glass-pill text-primary flex size-11 items-center justify-center rounded-xl border">
                                <Share2 className="size-5" aria-hidden="true" />
                            </span>
                            <div>
                                <p className="text-foreground text-sm font-medium">No lead sources found.</p>
                                <p className="mt-1 text-sm">Create your first source to track where leads come from.</p>
                            </div>
                            <Button variant="link" onClick={handleCreateNew}>Create the first one</Button>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <Table data-glass="table">
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Description</TableHead>
                                        <TableHead>Created At</TableHead>
                                        <TableHead className="w-[80px]"></TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {sources.map((source) => (
                                        <TableRow key={source.id}>
                                            <TableCell className="font-medium">{source.name}</TableCell>
                                            <TableCell className="text-muted-foreground">{source.description || "-"}</TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {new Date(source.created_at).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" className="group/menu h-8 w-8 p-0">
                                                            <span className="sr-only">Open menu</span>
                                                            <MoreHorizontal className="h-4 w-4 transition-transform duration-150 motion-safe:group-hover/menu:scale-110" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem onClick={() => handleEdit(source)}>
                                                            <Pencil className="mr-2 h-4 w-4" />
                                                            Edit
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            className="text-red-600 focus:text-red-600"
                                                            onClick={() => confirmDelete(source.id)}
                                                        >
                                                            <Trash2 className="mr-2 h-4 w-4" />
                                                            Delete
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </div>
            </Reveal>

            {/* Modals */}
            <LeadSourceFormModal
                open={isFormOpen}
                onOpenChange={setIsFormOpen}
                source={selectedSource}
            />

            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the lead source.
                            Note: Deletion will fail if leads are currently tracking this source.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={deleteSource.isPending}>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={(e) => {
                                e.preventDefault();
                                executeDelete();
                            }}
                            disabled={deleteSource.isPending}
                            className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
                        >
                            {deleteSource.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delete"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
