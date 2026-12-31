"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useProducts, useDeleteProduct } from "@/hooks/useProducts";
import { Product } from "@/lib/schemas";
import { formatCurrency } from "@/lib/utils";
import { Package, Plus, Search, MoreHorizontal, Pencil, Trash2, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

import { ProductFormModal } from "./components/ProductForm";
import { AnimatedNumber, PageHeader, Reveal } from "@/components/motion";

export default function ProductsPage() {
    const { data: session } = useSession();
    const { data, isLoading } = useProducts();
    const deleteProduct = useDeleteProduct();

    const currency = session?.user?.currency || "USD";

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Product | undefined>();

    // Delete Confirmation State
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [productToDelete, setProductToDelete] = useState<string | null>(null);

    const products = data?.data || [];

    const handleCreateNew = () => {
        setSelectedProduct(undefined);
        setIsFormOpen(true);
    };

    const handleEdit = (product: Product) => {
        setSelectedProduct(product);
        setIsFormOpen(true);
    };

    const confirmDelete = (id: string) => {
        setProductToDelete(id);
        setIsDeleteDialogOpen(true);
    };

    const executeDelete = () => {
        if (productToDelete) {
            deleteProduct.mutate(productToDelete, {
                onSuccess: () => {
                    setIsDeleteDialogOpen(false);
                    setProductToDelete(null);
                }
            });
        }
    };

    const formatPrice = (price: number) => {
        return formatCurrency(price, currency);
    };

    return (
        <div className="space-y-6">
            <PageHeader
                icon={Package}
                title="Products"
                description="Manage your products and services for invoicing."
                actions={
                    <Button onClick={handleCreateNew}>
                        <Plus className="h-4 w-4" /> Add Product
                    </Button>
                }
            />

            <Reveal y={12} delay={0.05}>
            <div data-glass="table-panel" className="glass-surface rounded-2xl border shadow-sm">
                <div data-glass="toolbar" className="glass-subtle p-4 border-b border-border flex flex-wrap items-center justify-between gap-3">
                    <div className="relative w-full max-w-sm">
                        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            placeholder="Filter products (UI Only)..."
                            className="pl-9"
                        />
                    </div>
                    <span className="glass-pill inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground">
                        <AnimatedNumber
                            value={data?.total ?? products.length}
                            ariaLabel={`${data?.total ?? products.length} products`}
                        />
                        <span>products</span>
                    </span>
                </div>

                {isLoading ? (
                    <div className="space-y-4 p-4">
                        {Array.from({ length: 5 }).map((_, index) => (
                            <div key={index} className="flex items-center gap-4">
                                <Skeleton className="h-4 w-1/4" />
                                <Skeleton className="h-4 flex-1" />
                                <Skeleton className="h-4 w-20" />
                                <Skeleton className="h-4 w-24" />
                            </div>
                        ))}
                    </div>
                ) : products.length === 0 ? (
                    <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
                        <span className="glass-pill flex size-12 items-center justify-center rounded-2xl border text-muted-foreground">
                            <Package className="h-6 w-6" />
                        </span>
                        <div className="space-y-1">
                            <p className="font-medium text-foreground">No products found.</p>
                            <p className="text-sm text-muted-foreground">Create your first product to start invoicing.</p>
                        </div>
                        <Button variant="outline" size="sm" onClick={handleCreateNew}>Create the first one</Button>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Description</TableHead>
                                    <TableHead>Price</TableHead>
                                    <TableHead>Created At</TableHead>
                                    <TableHead className="w-[80px]"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {products.map((product) => (
                                    <TableRow key={product.id}>
                                        <TableCell className="font-medium">{product.name}</TableCell>
                                        <TableCell className="text-muted-foreground">{product.description || "-"}</TableCell>
                                        <TableCell className="font-medium">{formatPrice(product.price)}</TableCell>
                                        <TableCell className="text-muted-foreground">
                                            {new Date(product.created_at).toLocaleDateString()}
                                        </TableCell>
                                        <TableCell>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" className="h-8 w-8 p-0">
                                                        <span className="sr-only">Open menu</span>
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem onClick={() => handleEdit(product)}>
                                                        <Pencil className="mr-2 h-4 w-4" />
                                                        Edit
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        className="text-red-600 focus:text-red-600"
                                                        onClick={() => confirmDelete(product.id)}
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
            <ProductFormModal
                open={isFormOpen}
                onOpenChange={setIsFormOpen}
                product={selectedProduct}
            />

            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the product.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={deleteProduct.isPending}>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={(e) => {
                                e.preventDefault();
                                executeDelete();
                            }}
                            disabled={deleteProduct.isPending}
                            className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
                        >
                            {deleteProduct.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delete"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
