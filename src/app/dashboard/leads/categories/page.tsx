"use client";

import { useState } from "react";
import { useLeadCategories, useDeleteLeadCategory } from "@/hooks/useLeads";
import { LeadCategory } from "@/lib/schemas";
import { Plus, Search, MoreHorizontal, Pencil, Trash2, Loader2, Tags } from "lucide-react";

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

import { LeadCategoryFormModal } from "./components/LeadCategoryForm";

/** Glass skeleton that mirrors the categories table while loading. */
function CategoriesTableSkeleton() {
    return (
        <div role="status" aria-busy="true" aria-label="Loading categories">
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
            <span className="sr-only">Loading categories…</span>
        </div>
    );
}

export default function LeadCategoriesPage() {
    const { data, isLoading } = useLeadCategories();
    const deleteCategory = useDeleteLeadCategory();

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<LeadCategory | undefined>();

    // Delete Confirmation State
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [categoryToDelete, setCategoryToDelete] = useState<string | null>(null);

    const categories = data?.data || [];
    const totalCategories = data?.total ?? categories.length;

    const handleCreateNew = () => {
        setSelectedCategory(undefined);
        setIsFormOpen(true);
    };

    const handleEdit = (category: LeadCategory) => {
        setSelectedCategory(category);
        setIsFormOpen(true);
    };

    const confirmDelete = (id: string) => {
        setCategoryToDelete(id);
        setIsDeleteDialogOpen(true);
    };

    const executeDelete = () => {
        if (categoryToDelete) {
            deleteCategory.mutate(categoryToDelete, {
                onSuccess: () => {
                    setIsDeleteDialogOpen(false);
                    setCategoryToDelete(null);
                }
            });
        }
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="Lead Categories"
                description="Manage classification categories for your leads."
                icon={Tags}
                actions={
                    <Button onClick={handleCreateNew}>
                        <Plus className="mr-2 h-4 w-4" /> Add Category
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
                                    placeholder="Filter categories (UI Only)..."
                                    aria-label="Filter categories"
                                    className="pl-9"
                                />
                            </div>
                            {!isLoading ? (
                                <Badge variant="secondary" className="shrink-0 px-2.5 py-1 text-xs font-medium text-muted-foreground">
                                    <AnimatedNumber
                                        value={totalCategories}
                                        suffix=" categories"
                                        ariaLabel={`${totalCategories} categories`}
                                    />
                                </Badge>
                            ) : null}
                        </div>
                    </Reveal>

                    {isLoading ? (
                        <CategoriesTableSkeleton />
                    ) : categories.length === 0 ? (
                        <div className="flex flex-col items-center justify-center gap-3 px-4 py-12 text-center text-muted-foreground">
                            <span className="glass-pill text-primary flex size-11 items-center justify-center rounded-xl border">
                                <Tags className="size-5" aria-hidden="true" />
                            </span>
                            <div>
                                <p className="text-foreground text-sm font-medium">No categories found.</p>
                                <p className="mt-1 text-sm">Create your first category to start grouping leads.</p>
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
                                    {categories.map((category) => (
                                        <TableRow key={category.id}>
                                            <TableCell className="font-medium">{category.name}</TableCell>
                                            <TableCell className="text-muted-foreground">{category.description || "-"}</TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {new Date(category.created_at).toLocaleDateString()}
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
                                                        <DropdownMenuItem onClick={() => handleEdit(category)}>
                                                            <Pencil className="mr-2 h-4 w-4" />
                                                            Edit
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            className="text-red-600 focus:text-red-600"
                                                            onClick={() => confirmDelete(category.id)}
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
            <LeadCategoryFormModal
                open={isFormOpen}
                onOpenChange={setIsFormOpen}
                category={selectedCategory}
            />

            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the category.
                            Note: Deletion will fail if leads are currently assigned to this category.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={deleteCategory.isPending}>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={(e) => {
                                e.preventDefault();
                                executeDelete();
                            }}
                            disabled={deleteCategory.isPending}
                            className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
                        >
                            {deleteCategory.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delete"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
