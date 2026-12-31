"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLeads, useLeadCategories } from "@/hooks/useLeads";
import { DateRangePicker, type DateField } from "@/components/date-range-picker";
import { Plus, Search, MoreHorizontal, Pencil, CalendarPlus, ChevronLeft, ChevronRight, FileText, Phone, MessageSquare, Upload, Users } from "lucide-react";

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
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { PageHeader, Reveal } from "@/components/motion";

import { AddAppointmentModal } from "./components/AddAppointmentModal";
import { AddFollowUpModal } from "./components/AddFollowUpModal";
import { CreateInvoiceModal } from "./components/CreateInvoiceModal";
import { ImportLeadsModal } from "./components/ImportLeadsModal";

/** Glass skeleton that mirrors the leads table columns while loading. */
function LeadsTableSkeleton() {
    return (
        <div role="status" aria-busy="true" aria-label="Loading leads">
            <div className="glass-subtle flex items-center gap-6 border-b border-border px-4 py-3">
                <Skeleton className="h-3.5 w-36" />
                <Skeleton className="h-3.5 w-20" />
                <Skeleton className="h-3.5 w-16" />
                <Skeleton className="h-3.5 w-20" />
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="h-3.5 w-20" />
                <Skeleton className="ml-auto h-7 w-7 rounded-md" />
            </div>
            <div className="divide-y divide-border">
                {Array.from({ length: 6 }).map((_, row) => (
                    <div key={row} className="flex items-center gap-6 px-4 py-3.5">
                        <Skeleton className="h-4 w-36" />
                        <Skeleton className="h-3.5 w-20" />
                        <Skeleton className="h-3.5 w-16" />
                        <Skeleton className="h-3.5 w-20" />
                        <Skeleton className="h-5 w-16 rounded-full" />
                        <Skeleton className="h-3.5 w-20" />
                        <Skeleton className="ml-auto h-7 w-7 rounded-md" />
                    </div>
                ))}
            </div>
            <span className="sr-only">Loading leads…</span>
        </div>
    );
}

export default function LeadsPage() {
    const router = useRouter();
    
    // Filter states
    const [searchInput, setSearchInput] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState<string | undefined>(undefined);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    
    // Date filter states
    const [startDate, setStartDate] = useState<Date | undefined>(undefined);
    const [endDate, setEndDate] = useState<Date | undefined>(undefined);
    const [dateField, setDateField] = useState<DateField>('created_at');

    // Debounce search input
    useEffect(() => {
        const timer = setTimeout(() => {
            setSearchQuery(searchInput);
        }, 300);
        return () => clearTimeout(timer);
    }, [searchInput]);

    // Reset to page 1 when filters change
    useEffect(() => {
        setPage(1);
    }, [searchQuery, selectedCategory, pageSize, startDate, endDate, dateField]);

    // Calculate offset
    const offset = (page - 1) * pageSize;

    const formatDateForAPI = (date: Date | undefined): string | undefined => {
        if (!date) return undefined;
        return date.toISOString();
    };

    // Fetch leads with filters and pagination
    const { data, isLoading } = useLeads({
        search: searchQuery,
        category_id: selectedCategory,
        date_from: startDate ? formatDateForAPI(startDate) : undefined,
        date_to: endDate ? formatDateForAPI(endDate) : undefined,
        date_field: startDate && endDate ? dateField : undefined,
        limit: pageSize,
        offset,
    });

    const total = data?.total || 0;
    const totalPages = Math.ceil(total / pageSize);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    // Fetch categories for dropdown
    const { data: categoriesData } = useLeadCategories({ limit: 100 });
    const categories = categoriesData?.data || [];

    // Appointment Modal State
    const [isAppointmentModalOpen, setIsAppointmentModalOpen] = useState(false);
    const [appointmentLeadId, setAppointmentLeadId] = useState<string | null>(null);

    // Follow-Up Modal State
    const [isFollowUpModalOpen, setIsFollowUpModalOpen] = useState(false);
    const [followUpLeadId, setFollowUpLeadId] = useState<string | null>(null);

    // Invoice Modal State
    const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
    const [invoiceLeadId, setInvoiceLeadId] = useState<string | null>(null);

    // Import Modal State
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);

    const leads = data?.data || [];

    const handleAddAppointment = (leadId: string) => {
        setAppointmentLeadId(leadId);
        setIsAppointmentModalOpen(true);
    };

    const handleAddFollowUp = (leadId: string) => {
        setFollowUpLeadId(leadId);
        setIsFollowUpModalOpen(true);
    };

    const handleCreateInvoice = (leadId: string) => {
        setInvoiceLeadId(leadId);
        setIsInvoiceModalOpen(true);
    };

    const navigateToEdit = (leadId: string) => {
        router.push(`/dashboard/leads/${leadId}`);
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="Leads"
                description="Manage and track your pipeline of potential customers."
                icon={Users}
                actions={
                    <>
                        <Button variant="outline" onClick={() => setIsImportModalOpen(true)}>
                            <Upload className="mr-2 h-4 w-4" /> Import
                        </Button>
                        <Button asChild>
                            <Link href="/dashboard/leads/new">
                                <Plus className="mr-2 h-4 w-4" /> Add Lead
                            </Link>
                        </Button>
                    </>
                }
            />

            <Reveal once y={12}>
                <div data-glass="table-panel" className="glass-surface overflow-hidden rounded-2xl border shadow-sm">
                    <Reveal once y={8} delay={0.06}>
                        <div data-glass="toolbar" className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-muted/30 p-4">
                            <div className="relative w-full max-w-sm">
                                <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" aria-hidden="true" />
                                <Input
                                    placeholder="Search leads..."
                                    aria-label="Search leads"
                                    className="pl-9"
                                    value={searchInput}
                                    onChange={(e) => setSearchInput(e.target.value)}
                                />
                            </div>
                            <div className="flex items-center gap-2 flex-wrap">
                                <Select
                                    value={selectedCategory || "all"}
                                    onValueChange={(value) => setSelectedCategory(value === "all" ? undefined : value)}
                                >
                                    <SelectTrigger className="w-full sm:w-[200px]" aria-label="Filter by category">
                                        <SelectValue placeholder="All Categories" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Categories</SelectItem>
                                        {categories.map((category) => (
                                            <SelectItem key={category.id} value={category.id}>
                                                {category.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <DateRangePicker
                                    startDate={startDate}
                                    endDate={endDate}
                                    onStartDateChange={setStartDate}
                                    onEndDateChange={setEndDate}
                                    dateField={dateField}
                                    onDateFieldChange={setDateField}
                                    showFieldSelector={true}
                                    placeholder="Filter by date"
                                />
                                <Select
                                    value={pageSize.toString()}
                                    onValueChange={(value) => setPageSize(Number(value))}
                                >
                                    <SelectTrigger className="w-[100px]" aria-label="Rows per page">
                                        <SelectValue placeholder="10" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="10">10</SelectItem>
                                        <SelectItem value="50">50</SelectItem>
                                        <SelectItem value="100">100</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </Reveal>

                    {isLoading ? (
                        <LeadsTableSkeleton />
                    ) : leads.length === 0 ? (
                        <div className="flex flex-col items-center justify-center gap-3 px-4 py-12 text-center text-muted-foreground">
                            <span className="glass-pill text-primary flex size-11 items-center justify-center rounded-xl border">
                                <Users className="size-5" aria-hidden="true" />
                            </span>
                            <div>
                                <p className="text-foreground text-sm font-medium">No leads found in the pipeline.</p>
                                <p className="mt-1 text-sm">Try adjusting your search or filters, or add a new lead.</p>
                            </div>
                            <div className="mt-1 flex items-center gap-2">
                                <Button variant="outline" size="sm" onClick={() => setIsImportModalOpen(true)}>
                                    Import
                                </Button>
                                <Button variant="link" size="sm" asChild>
                                    <Link href="/dashboard/leads/new">Create the first one</Link>
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <Table data-glass="table">
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Lead Name</TableHead>
                                            <TableHead>Designation</TableHead>
                                            <TableHead>Country</TableHead>
                                            <TableHead>Qualification</TableHead>
                                            <TableHead>Category</TableHead>
                                            <TableHead>Assigned To</TableHead>
                                            <TableHead>Comments</TableHead>
                                            <TableHead>Created</TableHead>
                                            <TableHead className="w-[80px]"></TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {leads.map((lead) => (
                                            <TableRow key={lead.id} className="cursor-pointer group" onClick={() => navigateToEdit(lead.id)}>
                                                <TableCell className="font-medium group-hover:underline">
                                                    {lead.first_name} {lead.last_name}
                                                </TableCell>
                                                <TableCell className="text-muted-foreground">
                                                    {lead.designation || "-"}
                                                </TableCell>
                                                <TableCell>
                                                    {lead.country?.name ? (
                                                        <span className="text-sm">{lead.country.name}</span>
                                                    ) : (
                                                        <span className="text-muted-foreground">-</span>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    {lead.qualification?.name ? (
                                                        <span className="text-sm">{lead.qualification.name}</span>
                                                    ) : (
                                                        <span className="text-muted-foreground">-</span>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    {lead.category?.name ? (
                                                        <Badge variant="outline">
                                                            {lead.category.name}
                                                        </Badge>
                                                    ) : (
                                                        <span className="text-muted-foreground">-</span>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    {lead.assigned_to_user?.name ? (
                                                        <span className="text-sm">{lead.assigned_to_user.name}</span>
                                                    ) : (
                                                        <span className="text-muted-foreground">-</span>
                                                    )}
                                                </TableCell>
                                                <TableCell className="max-w-[250px]">
                                                    {lead.comments ? (
                                                        <TooltipProvider>
                                                            <Tooltip>
                                                                <TooltipTrigger asChild>
                                                                    <div className="flex items-start gap-2 cursor-default">
                                                                        <MessageSquare className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
                                                                        <p className="text-sm text-muted-foreground line-clamp-2 text-left">
                                                                            {lead.comments}
                                                                        </p>
                                                                    </div>
                                                                </TooltipTrigger>
                                                                <TooltipContent
                                                                    side="top"
                                                                    className="max-w-[350px] p-3 text-sm"
                                                                >
                                                                    <p className="whitespace-pre-wrap break-words">{lead.comments}</p>
                                                                </TooltipContent>
                                                            </Tooltip>
                                                        </TooltipProvider>
                                                    ) : (
                                                        <span className="text-muted-foreground">-</span>
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-muted-foreground text-sm">
                                                    {new Date(lead.created_at).toLocaleDateString()}
                                                </TableCell>
                                                <TableCell onClick={(e) => e.stopPropagation()}>
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button variant="ghost" className="group/menu h-8 w-8 p-0">
                                                                <span className="sr-only">Open menu</span>
                                                                <MoreHorizontal className="h-4 w-4 transition-transform duration-150 motion-safe:group-hover/menu:scale-110" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            <DropdownMenuItem onClick={() => navigateToEdit(lead.id)}>
                                                                <Pencil className="mr-2 h-4 w-4" />
                                                                View / Edit
                                                            </DropdownMenuItem>
                                                            <DropdownMenuSeparator />
                                                            <DropdownMenuItem onClick={() => handleAddAppointment(lead.id)}>
                                                                <CalendarPlus className="mr-2 h-4 w-4 text-blue-500" />
                                                                Add Appointment
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem onClick={() => handleAddFollowUp(lead.id)}>
                                                                <Phone className="mr-2 h-4 w-4 text-orange-500" />
                                                                Add Follow Up
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem onClick={() => handleCreateInvoice(lead.id)}>
                                                                <FileText className="mr-2 h-4 w-4 text-green-600" />
                                                                Create Invoice
                                                            </DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {Math.min((page - 1) * pageSize + 1, total)} - {Math.min(page * pageSize, total)} of {total} leads
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setPage(p => p - 1)}
                                        disabled={!hasPrevPage}
                                    >
                                        <ChevronLeft className="h-4 w-4" />
                                    </Button>
                                    <span className="text-sm text-muted-foreground">
                                        Page {page} of {totalPages || 1}
                                    </span>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setPage(p => p + 1)}
                                        disabled={!hasNextPage}
                                    >
                                        <ChevronRight className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </Reveal>

            <AddAppointmentModal
                leadId={appointmentLeadId}
                open={isAppointmentModalOpen}
                onOpenChange={setIsAppointmentModalOpen}
            />

            <AddFollowUpModal
                leadId={followUpLeadId}
                open={isFollowUpModalOpen}
                onOpenChange={setIsFollowUpModalOpen}
            />

            <CreateInvoiceModal
                leadId={invoiceLeadId}
                open={isInvoiceModalOpen}
                onOpenChange={setIsInvoiceModalOpen}
            />

            <ImportLeadsModal
                open={isImportModalOpen}
                onOpenChange={setIsImportModalOpen}
            />
        </div>
    );
}
