import { z } from "zod";

export const LoginSchema = z.object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(1, "Password is required"),
});
export type LoginInput = z.infer<typeof LoginSchema>;

export const SignupSchema = z
    .object({
        company_name: z
            .string()
            .trim()
            .min(1, "Company name is required")
            .max(150, "Company name must be 150 characters or fewer"),
        name: z.string().trim().min(1, "Your name is required"),
        email: z.string().trim().email("Invalid email address"),
        mobile: z.string().trim().optional(),
        password: z
            .string()
            .min(6, "Password must be at least 6 characters")
            .max(72, "Password must be 72 characters or fewer"),
        confirm_password: z.string().min(1, "Please confirm your password"),
    })
    .refine((data) => data.password === data.confirm_password, {
        message: "Passwords do not match",
        path: ["confirm_password"],
    });
export type SignupInput = z.infer<typeof SignupSchema>;

export const UserSchema = z.object({
    id: z.string(),
    tenant_id: z.string(),
    name: z.string(),
    email: z.string().email(),
    mobile: z.string().optional(),
    role: z.string(),
    created_at: z.string(),
    updated_at: z.string(),
});
export type User = z.infer<typeof UserSchema>;

export const AuthResponseSchema = z.object({
    token: z.string(),
    user: UserSchema,
});
export type AuthResponse = z.infer<typeof AuthResponseSchema>;

export const AddressSchema = z.object({
    street: z.string().optional(),
    address_line: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    country: z.string().optional(),
    zip_code: z.string().optional(),
});
export type Address = z.infer<typeof AddressSchema>;

export const TenantSchema = z.object({
    id: z.string(),
    name: z.string(),
    email: z.string().email(),
    logo_url: z.string().url().optional().or(z.literal("")),
    stamp_url: z.string().url().optional().or(z.literal("")),
    address: AddressSchema.optional(),
    country_id: z.string().optional(),
    tax: z.number().optional(),
    next_invoice_number: z.number().optional(),
    next_receipt_number: z.number().optional(),
    created_at: z.string(),
    updated_at: z.string(),
});
export type Tenant = z.infer<typeof TenantSchema>;

export const CreateTenantSchema = z.object({
    name: z.string().min(1, "Company Name is required"),
    email: z.string().email("Invalid email address"),
    logo_url: z.string().url("Must be a valid URL").optional().or(z.literal("")),
    stamp_url: z.string().url("Must be a valid URL").optional().or(z.literal("")),
    address: AddressSchema.optional(),
    country_id: z.string().optional(),
    tax: z.string().optional(),
    admin_user: z.object({
        name: z.string().min(1, "Name is required"),
        email: z.string().email("Invalid email address"),
        mobile: z.string().min(1, "Mobile is required"),
        password: z.string().min(6, "Password must be at least 6 characters"),
        role: z.string().default("admin"),
    }),
});
export type CreateTenantInput = z.input<typeof CreateTenantSchema>;

export const EditTenantSchema = z.object({
    name: z.string().min(1, "Company Name is required"),
    email: z.string().email("Invalid email address"),
    logo_url: z.string().url("Must be a valid URL").optional().or(z.literal("")),
    stamp_url: z.string().url("Must be a valid URL").optional().or(z.literal("")),
    address: AddressSchema.optional(),
    country_id: z.string().optional(),
    tax: z.string().optional(),
    next_invoice_number: z.number().optional(),
    next_receipt_number: z.number().optional(),
});
export type EditTenantInput = z.input<typeof EditTenantSchema>;

// Leads Module Schemas

export const LeadCategorySchema = z.object({
    id: z.string(),
    name: z.string().min(1, "Category name is required"),
    description: z.string().optional(),
    created_at: z.string(),
    updated_at: z.string(),
});
export type LeadCategory = z.infer<typeof LeadCategorySchema>;

export const LeadCommentSchema = z.object({
    id: z.string(),
    lead_id: z.string(),
    author_id: z.string().optional(),
    author: z.object({
        id: z.string(),
        name: z.string().optional()
    }).optional(),
    content: z.string().min(1, "Comment cannot be empty"),
    created_at: z.string(),
    updated_at: z.string(),
});
export type LeadComment = z.infer<typeof LeadCommentSchema>;

export const LeadAppointmentSchema = z.object({
    id: z.string(),
    lead_id: z.string(),
    organizer_id: z.string(),
    title: z.string().min(1, "Title is required"),
    description: z.string().optional(),
    start_time: z.string(),
    end_time: z.string(),
    status: z.enum(["scheduled", "completed", "cancelled"]),
    created_at: z.string(),
    updated_at: z.string(),
});
export type LeadAppointment = z.infer<typeof LeadAppointmentSchema>;

export const LeadFollowUpSchema = z.object({
    id: z.string(),
    lead_id: z.string(),
    creator_id: z.string(),
    creator: z.object({
        id: z.string(),
        name: z.string().optional()
    }).optional(),
    title: z.string().min(1, "Title is required"),
    description: z.string().optional(),
    start_time: z.string(),
    end_time: z.string(),
    status: z.enum(["active", "closed"]),
    created_at: z.string(),
    updated_at: z.string(),
});
export type LeadFollowUp = z.infer<typeof LeadFollowUpSchema>;

export const LeadSourceSchema = z.object({
    id: z.string(),
    name: z.string().min(1, "Source name is required"),
    description: z.string().optional(),
    created_at: z.string(),
    updated_at: z.string(),
});
export type LeadSource = z.infer<typeof LeadSourceSchema>;

export const QualificationSchema = z.object({
    id: z.string(),
    name: z.string(),
    is_active: z.boolean(),
    created_at: z.string(),
    updated_at: z.string(),
});
export type Qualification = z.infer<typeof QualificationSchema>;

export const CountrySchema = z.object({
    id: z.string(),
    name: z.string(),
    iso2: z.string().optional(),
    iso3: z.string().optional(),
    phone_code: z.string().optional(),
    currency: z.string().optional(),
    currency_name: z.string().optional(),
    is_active: z.boolean().optional(),
    created_at: z.string().optional(),
    updated_at: z.string().optional(),
});
export type Country = z.infer<typeof CountrySchema>;

export const LeadSchema = z.object({
    id: z.string(),
    tenant_id: z.string().optional(),
    assigned_to: z.union([
        z.string(),
        z.object({ id: z.string(), name: z.string().optional() })
    ]).optional(),
    category_id: z.union([
        z.string(),
        z.object({ id: z.string(), name: z.string().optional() })
    ]).optional(),
    source_id: z.union([
        z.string(),
        z.object({ id: z.string(), name: z.string().optional() })
    ]).optional(),
    country_id: z.union([
        z.string(),
        z.object({ id: z.string(), name: z.string().optional() })
    ]).optional(),
    qualification_id: z.union([
        z.string(),
        z.object({ id: z.string(), name: z.string().optional() })
    ]).optional(),
    first_name: z.string().min(1, "First name is required"),
    last_name: z.string().min(1, "Last name is required"),
    designation: z.string().optional(),
    email: z.string().email("Invalid email").optional().or(z.literal("")),
    phone: z.string().optional(),
    status: z.string(),
    category: z.object({
        id: z.string(),
        name: z.string().optional()
    }).optional(),
    source: z.object({
        id: z.string(),
        name: z.string().optional()
    }).optional(),
    assigned_to_user: z.object({
        id: z.string(),
        name: z.string().optional()
    }).optional(),
    country: CountrySchema.optional(),
    qualification: z.object({
        id: z.string(),
        name: z.string().optional()
    }).optional(),
    address: z.object({
        street: z.string().optional(),
        address_line: z.string().optional(),
        city: z.string().optional(),
        state: z.string().optional(),
        zip_code: z.string().optional(),
        country: z.string().optional(),
    }).optional(),
    comments: z.string().optional(),
    created_at: z.string(),
    updated_at: z.string(),
});
export type Lead = z.infer<typeof LeadSchema>;

export interface ImportError {
    row: number;
    field: string;
    value: string;
    reason: string;
}

export interface ImportResult {
    total_rows: number;
    inserted: number;
    skipped: number;
    created_categories: string[];
    created_sources: string[];
    created_qualifications: string[];
    errors: ImportError[];
}

export interface ImportPreviewMapping {
    column_index: number;
    header_name: string;
    target_field: string;
    confidence: number;
}

export interface ImportTargetField {
    name: string;
    label: string;
    type: "string" | "reference";
    reference_type?: "category" | "source" | "qualification" | "country";
}

export interface ImportReferenceOption {
    id: string;
    name: string;
}

export interface ImportPreviewResponse {
    session_id: string;
    expires_at: string;
    headers: string[];
    sample_rows: string[][];
    total_rows: number;
    suggested_mappings: ImportPreviewMapping[];
    available_target_fields: ImportTargetField[];
    existing_categories: ImportReferenceOption[];
    existing_sources: ImportReferenceOption[];
    existing_qualifications: ImportReferenceOption[];
}

// Invoice Module Types

export const InvoiceItemSchema = z.object({
    product_id: z.string(),
    product_name: z.string(),
    quantity: z.number(),
    unit_price: z.number(),
    total: z.number(),
});
export type InvoiceItem = z.infer<typeof InvoiceItemSchema>;

export const InvoiceSchema = z.object({
    id: z.string(),
    tenant_id: z.string(),
    lead_id: z.string(),
    invoice_number: z.number(),
    items: z.array(InvoiceItemSchema),
    subtotal: z.number(),
    discount: z.number(),
    tax_percentage: z.number(),
    tax_amount: z.number(),
    total_amount: z.number(),
    paid_amount: z.number(),
    paid_amount_vat: z.number(),
    due_date: z.string(),
    status: z.enum(["pending", "partial", "paid"]),
    created_at: z.string(),
    updated_at: z.string(),
});
export type Invoice = z.infer<typeof InvoiceSchema>;

// Receipt Module Types

export const ReceiptSchema = z.object({
    id: z.string(),
    tenant_id: z.string(),
    invoice_id: z.string(),
    receipt_number: z.number(),
    amount_paid: z.number(),
    tax_amount: z.number(),
    total_paid: z.number(),
    payment_date: z.string(),
    created_at: z.string(),
});
export type Receipt = z.infer<typeof ReceiptSchema>;

// Products Module Schemas

export const ProductSchema = z.object({
    id: z.string(),
    tenant_id: z.string(),
    name: z.string(),
    description: z.string().optional(),
    price: z.number(),
    created_at: z.string(),
    updated_at: z.string(),
});
export type Product = z.infer<typeof ProductSchema>;

// Lead Import Types
