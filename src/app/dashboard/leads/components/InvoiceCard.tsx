"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { Invoice, Receipt } from "@/lib/schemas";
import { useInvoiceReceipts } from "@/hooks/useInvoices";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Pencil, Plus, ChevronDown, ChevronRight, Receipt as ReceiptIcon, Eye } from "lucide-react";

interface InvoiceCardProps {
    invoice: Invoice;
    onEdit: () => void;
    onAddReceipt: () => void;
    onEditReceipt: (receipt: Receipt) => void;
    onPreviewInvoice: (invoice: Invoice) => void;
    onPreviewReceipt: (receipt: Receipt, allReceipts: Receipt[]) => void;
}

export function InvoiceCard({ invoice, onEdit, onAddReceipt, onEditReceipt, onPreviewInvoice, onPreviewReceipt }: InvoiceCardProps) {
    const { data: session } = useSession();
    const [isExpanded, setIsExpanded] = useState(false);
    const { data: receipts, isLoading: isLoadingReceipts } = useInvoiceReceipts(invoice.id);

    const currency = session?.user?.currency || "USD";
    const formatPrice = (amount: number) => formatCurrency(amount, currency);

    const remainingAmount = invoice.total_amount - invoice.paid_amount_vat;

    const statusVariant: "default" | "secondary" | "outline" | "destructive" = 
        invoice.status === 'paid' ? 'secondary' :
        invoice.status === 'partial' ? 'outline' : 'default';

    return (
        <div data-glass="panel" className="glass-surface border border-border rounded-lg overflow-hidden">
            {/* Invoice Header */}
            <div
                data-glass="row"
                className="p-4 cursor-pointer hover:bg-accent/40 transition-colors"
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        {isExpanded ? (
                            <ChevronDown className="h-4 w-4 text-zinc-400" />
                        ) : (
                            <ChevronRight className="h-4 w-4 text-zinc-400" />
                        )}
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="font-semibold">INV-{String(invoice.invoice_number).padStart(3, '0')}</span>
                                <Badge variant={statusVariant}>{invoice.status}</Badge>
                            </div>
                            <div className="text-sm text-muted-foreground">
                                {formatPrice(invoice.total_amount)} • Due: {new Date(invoice.due_date).toLocaleDateString()}
                            </div>
                        </div>
                    </div>
                    <div className="text-right flex items-center gap-2">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                                e.stopPropagation();
                                onPreviewInvoice(invoice);
                            }}
                        >
                            <Eye className="h-4 w-4" />
                        </Button>
                        {invoice.status !== 'paid' && (
                            <div className="text-sm text-zinc-500">
                                Paid: {formatPrice(invoice.paid_amount_vat)}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Expanded Content */}
            {isExpanded && (
                <div className="border-t border-zinc-200 dark:border-zinc-800 p-4 space-y-4">
                    {/* Invoice Items */}
                    <div>
                        <h4 className="text-sm font-medium mb-2">Items</h4>
                        <div data-glass="inset" className="bg-zinc-50 dark:bg-zinc-900 rounded-md p-3">
                            <table data-glass="table" className="w-full text-sm">
                                <thead>
                                    <tr className="text-left text-zinc-500">
                                        <th className="pb-2">Product</th>
                                        <th className="pb-2 text-center">Qty</th>
                                        <th className="pb-2 text-right">Unit Price</th>
                                        <th className="pb-2 text-right">Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {invoice.items.map((item, idx) => (
                                        <tr key={idx}>
                                            <td className="py-1">{item.product_name}</td>
                                            <td className="py-1 text-center">{item.quantity}</td>
                                            <td className="py-1 text-right">{formatPrice(item.unit_price)}</td>
                                            <td className="py-1 text-right">{formatPrice(item.total)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Invoice Summary */}
                    <div className="flex justify-between text-sm">
                        <div className="space-y-1">
                            <div className="text-zinc-500">Subtotal</div>
                            <div className="text-zinc-500">Discount</div>
                            <div className="text-zinc-500">Tax ({invoice.tax_percentage}%)</div>
                            <div className="font-medium">Total</div>
                            <div className="text-zinc-500">Paid</div>
                            {invoice.status !== 'paid' && (
                                <div className="font-medium text-green-600">Remaining</div>
                            )}
                        </div>
                        <div className="space-y-1 text-right">
                            <div>{formatPrice(invoice.subtotal)}</div>
                            <div>-{formatPrice(invoice.discount)}</div>
                            <div>{formatPrice(invoice.tax_amount)}</div>
                            <div className="font-medium">{formatPrice(invoice.total_amount)}</div>
                            <div>{formatPrice(invoice.paid_amount_vat)}</div>
                            {invoice.status !== 'paid' && (
                                <div className="font-medium text-green-600">{formatPrice(remainingAmount)}</div>
                            )}
                        </div>
                    </div>

                    {/* Due Date */}
                    <div className="text-sm text-zinc-500 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                        Due Date: {new Date(invoice.due_date).toLocaleDateString()}
                    </div>

                    {/* Receipts Section */}
                    <div className="pt-2">
                        <div className="flex items-center justify-between mb-2">
                            <h4 className="text-sm font-medium flex items-center gap-2">
                                <ReceiptIcon className="h-4 w-4" />
                                Receipts
                            </h4>
                            {invoice.status !== 'paid' && (
                                <Button type="button" size="sm" variant="outline" onClick={onAddReceipt}>
                                    <Plus className="h-3 w-3 mr-1" />
                                    Add Receipt
                                </Button>
                            )}
                        </div>
                        
                        {isLoadingReceipts ? (
                            <div className="space-y-2 py-1">
                                {[0, 1].map((i) => (
                                    <div key={i} data-glass="inset" className="flex items-center justify-between gap-4 rounded-md border bg-zinc-50 p-2 dark:bg-zinc-900">
                                        <Skeleton className="h-4 w-40" />
                                        <Skeleton className="h-6 w-16 rounded-md" />
                                    </div>
                                ))}
                            </div>
                        ) : !receipts || receipts.length === 0 ? (
                            <div data-glass="inset" className="flex flex-col items-center gap-1.5 rounded-md border border-dashed bg-zinc-50 py-4 text-center dark:bg-zinc-900">
                                <ReceiptIcon className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                                <p className="text-sm text-muted-foreground italic">No receipts yet.</p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {receipts.map((receipt) => (
                                    <div 
                                        key={receipt.id}
                                        data-glass="inset"
                                        className="flex items-center justify-between p-2 bg-zinc-50 dark:bg-zinc-900 rounded-md text-sm transition-colors hover:bg-accent/40"
                                    >
                                        <div>
                                            <span className="font-medium">RCP-{String(receipt.receipt_number).padStart(3, '0')}</span>
                                            <span className="text-zinc-500 ml-2">
                                                {formatPrice(receipt.amount_paid)} (+{formatPrice(receipt.tax_amount)} tax)
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-zinc-500 text-xs">
                                                {new Date(receipt.payment_date).toLocaleDateString()}
                                            </span>
                                            <Button 
                                                type="button" 
                                                variant="ghost" 
                                                size="icon" 
                                                className="h-6 w-6"
                                                onClick={() => onPreviewReceipt(receipt, receipts || [])}
                                            >
                                                <Eye className="h-3 w-3" />
                                            </Button>
                                            <Button 
                                                type="button" 
                                                variant="ghost" 
                                                size="icon" 
                                                className="h-6 w-6"
                                                onClick={() => onEditReceipt(receipt)}
                                            >
                                                <Pencil className="h-3 w-3" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-end gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                        <Button type="button" size="sm" variant="outline" onClick={onEdit} disabled={invoice.status === 'paid'}>
                            <Pencil className="h-3 w-3 mr-1" />
                            Edit Invoice
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
