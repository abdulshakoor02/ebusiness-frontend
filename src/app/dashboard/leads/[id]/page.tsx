"use client";

import { use, useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
    useLead,
    useUpdateLead,
    useLeadCategories,
    useLeadComments,
    useCreateLeadComment,
    useLeadAppointments,
    useLeadFollowUps,
    useLeadSources,
    useCountries,
    useQualifications
} from "@/hooks/useLeads";
import { useLeadInvoices, useInvoiceReceipts } from "@/hooks/useInvoices";
import { useUsers } from "@/hooks/useUsers";
import { usePermissions } from "@/context/PermissionsContext";
import { LeadSchema, Lead, Invoice, Receipt, LeadFollowUp } from "@/lib/schemas";
import { z } from "zod";
import { ArrowLeft, Loader2, Save, MessageSquarePlus, CalendarDays, Clock, CheckCircle2, XCircle, FileText, Plus, Phone, UserRound, Inbox } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader, Reveal, Stagger, StaggerItem } from "@/components/motion";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Combobox } from "@/components/ui/combobox";
import Link from "next/link";
import { AddAppointmentModal } from "../components/AddAppointmentModal";
import { AddFollowUpModal } from "../components/AddFollowUpModal";
import { CreateInvoiceModal } from "../components/CreateInvoiceModal";
import { EditInvoiceModal } from "../components/EditInvoiceModal";
import { CreateReceiptModal } from "../components/CreateReceiptModal";
import { EditReceiptModal } from "../components/EditReceiptModal";
import { InvoiceCard } from "../components/InvoiceCard";
import { InvoicePreviewModal } from "../components/InvoicePreviewModal";
import { ReceiptPreviewModal } from "../components/ReceiptPreviewModal";

const editLeadSchema = z.object({
    first_name: z.string().min(1, "First name is required"),
    last_name: z.string().min(1, "Last name is required"),
    designation: z.string().optional(),
    email: z.string().email("Invalid email").optional().or(z.literal("")),
    phone: z.string().optional(),
    category_id: z.string().optional(),
    source_id: z.string().optional(),
    country_id: z.string().optional(),
    qualification_id: z.string().optional(),
    assigned_to: z.string().optional(),
    address: z.object({
        street: z.string().optional(),
        address_line: z.string().optional(),
        city: z.string().optional(),
        state: z.string().optional(),
        zip_code: z.string().optional(),
        country: z.string().optional(),
    }).optional(),
});
type EditLeadFormValues = z.infer<typeof editLeadSchema>;

export default function EditLeadPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = use(params);
    const leadId = resolvedParams.id;
    const router = useRouter();
    const { data: session } = useSession();
    const { hasPermission } = usePermissions();

    // Queries
    const { data: lead, isLoading: isLoadingLead } = useLead(leadId);
    const { data: categoriesData, isLoading: isLoadingCategories } = useLeadCategories({ limit: 100 });
    const { data: sourcesData, isLoading: isLoadingSources } = useLeadSources({ limit: 100 });
    const { data: countriesData, isLoading: isLoadingCountries } = useCountries({ limit: 200 });
    const { data: qualificationsData, isLoading: isLoadingQualifications } = useQualifications({ limit: 100 });
    const { data: usersData } = useUsers({ limit: 100 });
    const { data: commentsData, isLoading: isLoadingComments } = useLeadComments(leadId);
    const { data: appointmentsData, isLoading: isLoadingAppointments } = useLeadAppointments(leadId);
    const { data: followUpsData, isLoading: isLoadingFollowUps } = useLeadFollowUps(leadId);
    const { data: invoices, isLoading: isLoadingInvoices } = useLeadInvoices(leadId);
    // Mutations
    const updateLead = useUpdateLead();
    const createComment = useCreateLeadComment();

    const categories = categoriesData?.data || [];
    const sources = sourcesData?.data || [];
    const countries = countriesData?.data || [];
    const qualifications = qualificationsData?.data || [];
    const users = usersData?.data || [];
    const comments = commentsData?.data || [];
    const appointments = appointmentsData?.data || [];
    const followUps = followUpsData?.data || [];

    const countryOptions = countries.map(c => ({ value: c.id, label: c.name }));
    const qualificationOptions = qualifications.map(q => ({ value: q.id, label: q.name }));
    const assignedToOptions = users.map(u => ({ value: u.id, label: u.name }));

    // State for Modals & Local Forms
    const [newComment, setNewComment] = useState("");
    const [isAppointmentModalOpen, setIsAppointmentModalOpen] = useState(false);
    const [isFollowUpModalOpen, setIsFollowUpModalOpen] = useState(false);

    // Invoice & Receipt Modals State
    const [isCreateInvoiceModalOpen, setIsCreateInvoiceModalOpen] = useState(false);
    const [editingInvoiceId, setEditingInvoiceId] = useState<string | null>(null);
    const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);
    const [creatingReceiptForInvoice, setCreatingReceiptForInvoice] = useState<string | null>(null);
    const [expandedInvoices, setExpandedInvoices] = useState<Set<string>>(new Set());
    
    // Preview Modals State
    const [previewingInvoice, setPreviewingInvoice] = useState<Invoice | null>(null);
    const [previewingReceipt, setPreviewingReceipt] = useState<Receipt | null>(null);
    const [previewReceipts, setPreviewReceipts] = useState<Receipt[]>([]);

    const form = useForm<EditLeadFormValues>({
        resolver: zodResolver(editLeadSchema),
        defaultValues: {
            first_name: "",
            last_name: "",
            designation: "",
            email: "",
            phone: "",
            category_id: "",
            source_id: "",
            country_id: "",
            qualification_id: "",
            assigned_to: "",
            address: {
                street: "",
                address_line: "",
                city: "",
                state: "",
                zip_code: "",
                country: "",
            },
        },
        values: lead ? {
            first_name: lead.first_name || "",
            last_name: lead.last_name || "",
            designation: lead.designation || "",
            email: lead.email || "",
            phone: lead.phone || "",
            category_id: typeof lead.category_id === 'object' && lead.category_id !== null
                ? lead.category_id.id
                : (lead.category_id || ""),
            source_id: typeof lead.source_id === 'object' && lead.source_id !== null
                ? lead.source_id.id
                : (lead.source_id || ""),
            country_id: typeof lead.country_id === 'object' && lead.country_id !== null
                ? lead.country_id.id
                : (lead.country_id || ""),
            qualification_id: typeof lead.qualification_id === 'object' && lead.qualification_id !== null
                ? lead.qualification_id.id
                : (lead.qualification_id || ""),
            assigned_to: typeof lead.assigned_to === 'object' && lead.assigned_to !== null
                ? lead.assigned_to.id
                : (lead.assigned_to || ""),
            address: lead.address || {
                street: "",
                address_line: "",
                city: "",
                state: "",
                zip_code: "",
                country: "",
            },
        } : undefined,
    });

    useEffect(() => {
        if (lead) {
            form.reset({
                first_name: lead.first_name || "",
                last_name: lead.last_name || "",
                designation: lead.designation || "",
                email: lead.email || "",
                phone: lead.phone || "",
                category_id: typeof lead.category_id === 'object' && lead.category_id !== null
                    ? lead.category_id.id
                    : (lead.category_id || ""),
                source_id: typeof lead.source_id === 'object' && lead.source_id !== null
                    ? lead.source_id.id
                    : (lead.source_id || ""),
                country_id: typeof lead.country_id === 'object' && lead.country_id !== null
                    ? lead.country_id.id
                    : (lead.country_id || ""),
                qualification_id: typeof lead.qualification_id === 'object' && lead.qualification_id !== null
                    ? lead.qualification_id.id
                    : (lead.qualification_id || ""),
                assigned_to: typeof lead.assigned_to === 'object' && lead.assigned_to !== null
                    ? lead.assigned_to.id
                    : (lead.assigned_to || ""),
                address: lead.address || {
                    street: "",
                    address_line: "",
                    city: "",
                    state: "",
                    zip_code: "",
                    country: "",
                },
            });
        }
    }, [lead, form]);

    function onSubmit(data: EditLeadFormValues) {
        const payload = {
            ...data,
            assigned_to: data.assigned_to || undefined,
        };
        updateLead.mutate({ id: leadId, data: payload });
    }

    function handleAddComment() {
        if (!newComment.trim()) return;
        createComment.mutate(
            { lead_id: leadId, content: newComment },
            {
                onSuccess: () => setNewComment(""),
            }
        );
    }

    if (isLoadingLead || isLoadingCategories || isLoadingSources || isLoadingCountries || isLoadingQualifications || isLoadingFollowUps) {
        return (
            <div className="space-y-8 max-w-4xl mx-auto pb-12">
                <div className="flex items-center gap-4">
                    <Skeleton className="size-10 rounded-xl" />
                    <div className="space-y-2">
                        <Skeleton className="h-7 w-56" />
                        <Skeleton className="h-4 w-72" />
                    </div>
                </div>
                {[0, 1].map((i) => (
                    <Card key={i}>
                        <CardHeader className="space-y-2">
                            <Skeleton className="h-5 w-40" />
                            <Skeleton className="h-4 w-64" />
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {Array.from({ length: 6 }).map((_, j) => (
                                    <div key={j} className="space-y-2">
                                        <Skeleton className="h-4 w-24" />
                                        <Skeleton className="h-9 w-full" />
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        );
    }

    if (!lead) {
        return (
            <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
                <div data-glass="inset" className="glass-subtle flex size-12 items-center justify-center rounded-full border">
                    <Inbox className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                </div>
                <p className="text-muted-foreground">Lead not found</p>
                <Button variant="link" asChild><Link href="/dashboard/leads">Back to Leads</Link></Button>
            </div>
        );
    }

    return (
        <div className="space-y-8 max-w-4xl mx-auto pb-12">
            <PageHeader
                icon={UserRound}
                title={`${lead.first_name} ${lead.last_name}`}
                description="View and edit lead details, comments, and appointments."
                actions={
                    <Button variant="outline" size="icon" asChild>
                        <Link href="/dashboard/leads" aria-label="Back to leads">
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                    </Button>
                }
            />

            {/* Main Lead Form */}
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <Stagger className="space-y-6" stagger={0.06}>
                    <StaggerItem>
                    <Card>
                        <CardHeader>
                            <CardTitle>Lead Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="first_name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>First Name</FormLabel>
                                            <FormControl><Input {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="last_name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Last Name</FormLabel>
                                            <FormControl><Input {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="email"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Email Address</FormLabel>
                                            <FormControl><Input type="email" {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="phone"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Phone Number</FormLabel>
                                            <FormControl><Input type="tel" {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="designation"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Designation</FormLabel>
                                            <FormControl><Input {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="country_id"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Country</FormLabel>
                                            <Combobox
                                                options={countryOptions}
                                                value={field.value}
                                                onValueChange={field.onChange}
                                                placeholder="Select a country"
                                                searchPlaceholder="Search countries..."
                                                emptyText="No countries found"
                                                disabled={isLoadingCountries}
                                            />
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="qualification_id"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Qualification</FormLabel>
                                            <Combobox
                                                options={qualificationOptions}
                                                value={field.value}
                                                onValueChange={field.onChange}
                                                placeholder="Select qualification"
                                                searchPlaceholder="Search qualifications..."
                                                emptyText="No qualifications found"
                                                disabled={isLoadingQualifications}
                                            />
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="category_id"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Category</FormLabel>
                                            <Select key={field.value} onValueChange={field.onChange} value={field.value || undefined}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select a category" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {categories.map(cat => (
                                                        <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="source_id"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Source</FormLabel>
                                            <Select key={field.value} onValueChange={field.onChange} value={field.value || undefined}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select a source" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="none">No Source</SelectItem>
                                                    {sources.map(s => (
                                                        <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                {!hasPermission("can_list_own_leads") && (
                                    <FormField
                                        control={form.control}
                                        name="assigned_to"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Assigned To</FormLabel>
                                                <Combobox
                                                    options={assignedToOptions}
                                                    value={field.value}
                                                    onValueChange={field.onChange}
                                                    placeholder="Assign to user"
                                                    searchPlaceholder="Search users..."
                                                    emptyText="No users found"
                                                />
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                )}
                            </div>
                        </CardContent>
                    </Card>
                    </StaggerItem>

                    <StaggerItem>
                    <Card>
                        <CardHeader>
                            <CardTitle>Address</CardTitle>
                            <CardDescription>Address details for this lead.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="address.street"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Street</FormLabel>
                                            <FormControl>
                                                <Input placeholder="123 Main St" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="address.address_line"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Address Line 2</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Suite, Apt, Unit, etc." {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="address.city"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>City</FormLabel>
                                            <FormControl>
                                                <Input placeholder="New York" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="address.state"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>State / Province</FormLabel>
                                            <FormControl>
                                                <Input placeholder="NY" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="address.zip_code"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>ZIP / Postal Code</FormLabel>
                                            <FormControl>
                                                <Input placeholder="10001" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="address.country"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Country</FormLabel>
                                            <FormControl>
                                                <Input placeholder="United States" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </CardContent>
                    </Card>
                    </StaggerItem>
                    </Stagger>

                    <Reveal delay={0.05} className="flex justify-end">
                        <Button type="submit" disabled={updateLead.isPending}>
                            {updateLead.isPending ? (
                                <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving...</>
                            ) : (
                                <><Save className="mr-2 h-4 w-4" />Save Changes</>
                            )}
                        </Button>
                    </Reveal>
                </form>
            </Form>

            <Reveal className="space-y-4">
                <Accordion data-glass="panel" type="multiple" className="glass-surface w-full border border-border rounded-lg" defaultValue={["comments", "appointments", "follow-ups"]}>

                    {/* Comments Accordion */}
                    <AccordionItem value="comments" className="px-6">
                        <AccordionTrigger className="text-lg font-semibold hover:no-underline py-6">
                            <span className="flex items-center gap-2">
                                <MessageSquarePlus className="h-5 w-5 text-zinc-500" />
                                Comments & Notes
                            </span>
                        </AccordionTrigger>
                        <AccordionContent className="space-y-6 pb-6">
                            <div className="flex flex-col gap-3">
                                <Textarea
                                    placeholder="Add a new note to this lead..."
                                    value={newComment}
                                    onChange={(e) => setNewComment(e.target.value)}
                                    className="resize-none h-24"
                                />
                                <div className="flex justify-end">
                                    <Button
                                        type="button"
                                        size="sm"
                                        onClick={handleAddComment}
                                        disabled={createComment.isPending || !newComment.trim()}
                                    >
                                        {createComment.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : "Post Comment"}
                                    </Button>
                                </div>
                            </div>

                            <div className="space-y-4">
                                {isLoadingComments ? (
                                    <div className="space-y-3">
                                        {[0, 1].map((i) => (
                                            <div key={i} data-glass="inset" className="space-y-2 rounded-lg border bg-zinc-50 p-4 dark:bg-zinc-900">
                                                <div className="flex justify-between gap-4">
                                                    <Skeleton className="h-3 w-24" />
                                                    <Skeleton className="h-3 w-32" />
                                                </div>
                                                <Skeleton className="h-4 w-full" />
                                                <Skeleton className="h-4 w-2/3" />
                                            </div>
                                        ))}
                                    </div>
                                ) : comments.length === 0 ? (
                                    <div data-glass="inset" className="flex flex-col items-center gap-2 rounded-md border border-dashed bg-zinc-50 py-8 text-center dark:bg-zinc-900">
                                        <MessageSquarePlus className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                                        <p className="text-sm text-muted-foreground italic">No comments yet.</p>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {comments.map((comment) => (
                                            <div key={comment.id} data-glass="inset" className="bg-zinc-50 dark:bg-zinc-900 p-4 rounded-lg border border-zinc-100 dark:border-zinc-800">
                                                <div className="flex justify-between items-start mb-2">
                                                    <span className="text-xs font-medium text-zinc-500">
                                                        {comment.author?.name || `User ${comment.author_id?.slice(-4) || 'Unknown'}`}
                                                    </span>
                                                    <span className="text-xs text-zinc-400">{new Date(comment.created_at).toLocaleString()}</span>
                                                </div>
                                                <p className="text-sm text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap">{comment.content}</p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </AccordionContent>
                    </AccordionItem>

                    {/* Appointments Accordion */}
                    <AccordionItem value="appointments" className="px-6 border-b-0">
                        <AccordionTrigger className="text-lg font-semibold hover:no-underline py-6">
                            <span className="flex items-center gap-2">
                                <CalendarDays className="h-5 w-5 text-zinc-500" />
                                Appointments
                            </span>
                        </AccordionTrigger>
                        <AccordionContent className="space-y-4 pb-6">
                            <div className="flex justify-end">
                                <Button type="button" size="sm" onClick={() => setIsAppointmentModalOpen(true)}>
                                    Schedule Appointment
                                </Button>
                            </div>

                            {isLoadingAppointments ? (
                                <div className="space-y-3">
                                    {[0, 1].map((i) => (
                                        <div key={i} data-glass="inset" className="flex items-center gap-4 rounded-lg border bg-zinc-50 p-4 dark:bg-zinc-900">
                                            <Skeleton className="size-5 rounded-full" />
                                            <div className="flex-1 space-y-2">
                                                <Skeleton className="h-4 w-40" />
                                                <Skeleton className="h-3 w-56" />
                                            </div>
                                            <Skeleton className="h-5 w-16 rounded-full" />
                                        </div>
                                    ))}
                                </div>
                            ) : appointments.length === 0 ? (
                                <div data-glass="inset" className="flex flex-col items-center gap-2 rounded-md border border-dashed bg-zinc-50 py-8 text-center dark:bg-zinc-900">
                                    <CalendarDays className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                                    <p className="text-sm text-muted-foreground italic">No appointments scheduled.</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {appointments.map((apt) => (
                                        <div key={apt.id} data-glass="inset" className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border border-border rounded-lg gap-4">
                                            <div className="flex items-start gap-4">
                                                <div className="mt-1">
                                                    {apt.status === 'completed' ? (
                                                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                                                    ) : apt.status === 'cancelled' ? (
                                                        <XCircle className="h-5 w-5 text-red-500" />
                                                    ) : (
                                                        <Clock className="h-5 w-5 text-blue-500" />
                                                    )}
                                                </div>
                                                <div>
                                                    <h4 className="font-semibold text-zinc-900 dark:text-zinc-100">{apt.title}</h4>
                                                    <p className="text-sm text-zinc-500">
                                                        {new Date(apt.start_time).toLocaleString()} - {new Date(apt.end_time).toLocaleTimeString()}
                                                    </p>
                                                    {apt.description && (
                                                        <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 line-clamp-2">{apt.description}</p>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Badge variant={
                                                    apt.status === 'completed' ? 'secondary' :
                                                        apt.status === 'cancelled' ? 'destructive' : 'default'
                                                }>
                                                    {apt.status}
                                                </Badge>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </AccordionContent></AccordionItem>

                    {/* Follow-Ups Accordion */}
                    <AccordionItem value="follow-ups" className="px-6 border-b-0">
                        <AccordionTrigger className="text-lg font-semibold hover:no-underline py-6">
                            <span className="flex items-center gap-2">
                                <Phone className="h-5 w-5 text-zinc-500" />
                                Follow-Ups
                            </span>
                        </AccordionTrigger>
                        <AccordionContent className="space-y-4 pb-6">
                            <div className="flex justify-end">
                                <Button type="button" size="sm" onClick={() => setIsFollowUpModalOpen(true)}>
                                    Add Follow Up
                                </Button>
                            </div>

                            {isLoadingFollowUps ? (
                                <div className="space-y-3">
                                    {[0, 1].map((i) => (
                                        <div key={i} data-glass="inset" className="flex items-center gap-4 rounded-lg border bg-zinc-50 p-4 dark:bg-zinc-900">
                                            <Skeleton className="size-5 rounded-full" />
                                            <div className="flex-1 space-y-2">
                                                <Skeleton className="h-4 w-40" />
                                                <Skeleton className="h-3 w-56" />
                                            </div>
                                            <Skeleton className="h-5 w-16 rounded-full" />
                                        </div>
                                    ))}
                                </div>
                            ) : followUps.length === 0 ? (
                                <div data-glass="inset" className="flex flex-col items-center gap-2 rounded-md border border-dashed bg-zinc-50 py-8 text-center dark:bg-zinc-900">
                                    <Phone className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                                    <p className="text-sm text-muted-foreground italic">No follow-ups scheduled.</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {followUps.map((followUp) => (
                                        <div key={followUp.id} data-glass="inset" className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border border-border rounded-lg gap-4">
                                            <div className="flex items-start gap-4">
                                                <div className="mt-1">
                                                    {followUp.status === 'closed' ? (
                                                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                                                    ) : (
                                                        <Phone className="h-5 w-5 text-orange-500" />
                                                    )}
                                                </div>
                                                <div>
                                                    <h4 className="font-semibold text-zinc-900 dark:text-zinc-100">{followUp.title}</h4>
                                                    <p className="text-sm text-zinc-500">
                                                        {new Date(followUp.start_time).toLocaleString()} - {new Date(followUp.end_time).toLocaleTimeString()}
                                                    </p>
                                                    {followUp.description && (
                                                        <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 line-clamp-2">{followUp.description}</p>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Badge variant={followUp.status === 'closed' ? 'secondary' : 'default'}>
                                                    {followUp.status}
                                                </Badge>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </AccordionContent>
                    </AccordionItem>

                    {/* Invoices Accordion */}
                    <AccordionItem value="invoices" className="px-6 border-b-0">
                        <AccordionTrigger className="text-lg font-semibold hover:no-underline py-6">
                            <span className="flex items-center gap-2">
                                <FileText className="h-5 w-5 text-zinc-500" />
                                Invoices
                            </span>
                        </AccordionTrigger>
                        <AccordionContent className="space-y-4 pb-6">
                            <div className="flex justify-end">
                                <Button type="button" size="sm" onClick={() => setIsCreateInvoiceModalOpen(true)}>
                                    <Plus className="h-4 w-4 mr-2" />
                                    Create Invoice
                                </Button>
                            </div>

                            {isLoadingInvoices ? (
                                <div className="space-y-3">
                                    {[0, 1].map((i) => (
                                        <div key={i} data-glass="inset" className="flex items-center justify-between gap-4 rounded-lg border bg-zinc-50 p-4 dark:bg-zinc-900">
                                            <div className="flex-1 space-y-2">
                                                <Skeleton className="h-4 w-36" />
                                                <Skeleton className="h-3 w-48" />
                                            </div>
                                            <Skeleton className="h-8 w-16 rounded-md" />
                                        </div>
                                    ))}
                                </div>
                            ) : !invoices || invoices.length === 0 ? (
                                <div data-glass="inset" className="flex flex-col items-center gap-2 rounded-md border border-dashed bg-zinc-50 py-8 text-center dark:bg-zinc-900">
                                    <FileText className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                                    <p className="text-sm text-muted-foreground italic">No invoices created yet.</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {invoices.map((invoice) => (
                                        <InvoiceCard
                                            key={invoice.id}
                                            invoice={invoice}
                                            onEdit={() => setEditingInvoiceId(invoice.id)}
                                            onAddReceipt={() => setCreatingReceiptForInvoice(invoice.id)}
                                            onEditReceipt={(receipt) => setSelectedReceipt(receipt)}
                                            onPreviewInvoice={(invoice) => setPreviewingInvoice(invoice)}
                                            onPreviewReceipt={(receipt, allReceipts) => {
                                                setPreviewingInvoice(invoice);
                                                setPreviewingReceipt(receipt);
                                                setPreviewReceipts(allReceipts);
                                            }}
                                        />
                                    ))}
                                </div>
                            )}
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>
            </Reveal>

            <AddAppointmentModal
                leadId={leadId}
                open={isAppointmentModalOpen}
                onOpenChange={setIsAppointmentModalOpen}
            />

            <AddFollowUpModal
                leadId={leadId}
                open={isFollowUpModalOpen}
                onOpenChange={setIsFollowUpModalOpen}
            />

            <CreateInvoiceModal
                leadId={leadId}
                open={isCreateInvoiceModalOpen}
                onOpenChange={setIsCreateInvoiceModalOpen}
            />

            <EditInvoiceModal
                invoiceId={editingInvoiceId}
                open={!!editingInvoiceId}
                onOpenChange={(open) => !open && setEditingInvoiceId(null)}
            />

            <CreateReceiptModal
                invoiceId={creatingReceiptForInvoice}
                open={!!creatingReceiptForInvoice}
                onOpenChange={(open) => !open && setCreatingReceiptForInvoice(null)}
            />

            <EditReceiptModal
                receipt={selectedReceipt}
                open={!!selectedReceipt}
                onOpenChange={(open) => !open && setSelectedReceipt(null)}
            />

            <InvoicePreviewModal
                invoice={previewingInvoice}
                open={!!previewingInvoice}
                onOpenChange={(open) => !open && setPreviewingInvoice(null)}
            />

            <ReceiptPreviewModal
                receipt={previewingReceipt}
                receipts={previewReceipts}
                invoice={previewingInvoice}
                open={!!previewingReceipt}
                onOpenChange={(open) => {
                    if (!open) {
                        setPreviewingReceipt(null);
                        setPreviewReceipts([]);
                    }
                }}
            />
        </div>
    );
}
