"use client";

import { useEffect, useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCurrentTenant, useUpdateCurrentTenant } from "@/hooks/useTenant";
import { useFileUpload } from "@/hooks/useFileUpload";
import { resolveFileUrl } from "@/lib/file-url";
import { Building2, Loader2, Upload, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { PageHeader, Stagger, StaggerItem } from "@/components/motion";

const companyInfoSchema = z.object({
    name: z.string().min(1, "Company name is required"),
    email: z.string().email("Invalid email address"),
    address: z.object({
        street: z.string().optional(),
        address_line: z.string().optional(),
        city: z.string().optional(),
        state: z.string().optional(),
        zip_code: z.string().optional(),
        country: z.string().optional(),
    }).optional(),
});

type CompanyInfoFormValues = z.infer<typeof companyInfoSchema>;

export default function CompanyInfoPage() {
    const { data: tenant, isLoading } = useCurrentTenant();
    const updateTenant = useUpdateCurrentTenant();
    const { uploadFile, deleteFile, isUploading } = useFileUpload();

    const [selectedLogo, setSelectedLogo] = useState<File | null>(null);
    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    const [selectedStamp, setSelectedStamp] = useState<File | null>(null);
    const [stampPreview, setStampPreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const stampFileInputRef = useRef<HTMLInputElement>(null);

    const form = useForm<CompanyInfoFormValues>({
        resolver: zodResolver(companyInfoSchema),
        defaultValues: {
            name: "",
            email: "",
            address: {
                street: "",
                address_line: "",
                city: "",
                state: "",
                zip_code: "",
                country: "",
            },
        },
    });

    useEffect(() => {
        if (tenant) {
            form.reset({
                name: tenant.name || "",
                email: tenant.email || "",
                address: {
                    street: tenant.address?.street || "",
                    address_line: tenant.address?.address_line || "",
                    city: tenant.address?.city || "",
                    state: tenant.address?.state || "",
                    zip_code: tenant.address?.zip_code || "",
                    country: tenant.address?.country || "",
                },
            });
            setSelectedLogo(null);
            setLogoPreview(resolveFileUrl(tenant.logo_url));
            setSelectedStamp(null);
            setStampPreview(resolveFileUrl(tenant.stamp_url));
        }
    }, [tenant, form]);

    const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedLogo(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setLogoPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const clearSelectedLogo = () => {
        setSelectedLogo(null);
        setLogoPreview(resolveFileUrl(tenant?.logo_url));
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleStampFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedStamp(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setStampPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const clearSelectedStamp = () => {
        setSelectedStamp(null);
        setStampPreview(resolveFileUrl(tenant?.stamp_url));
        if (stampFileInputRef.current) {
            stampFileInputRef.current.value = "";
        }
    };

    async function onSubmit(data: CompanyInfoFormValues) {
        if (!tenant) return;

        let logoUrl: string | undefined = undefined;
        let stampUrl: string | undefined = undefined;

        // Upload the replacement(s) FIRST. The previous objects are removed only
        // after the new references are persisted, so a failed upload can no
        // longer destroy the existing branding. `uploadFile` surfaces the
        // failure as a toast; aborting here leaves the stored
        // logo_url / stamp_url untouched.
        if (selectedLogo) {
            const uploadedUrl = await uploadFile(data.name, selectedLogo);
            if (!uploadedUrl) return;
            logoUrl = uploadedUrl;
        }

        if (selectedStamp) {
            const uploadedUrl = await uploadFile(data.name, selectedStamp);
            if (!uploadedUrl) return;
            stampUrl = uploadedUrl;
        }

        // Previous objects that are safe to remove once the update succeeds.
        const previousLogoUrl = logoUrl ? tenant.logo_url : undefined;
        const previousStampUrl = stampUrl ? tenant.stamp_url : undefined;

        const payload = {
            ...data,
            logo_url: logoUrl,
            stamp_url: stampUrl,
        };

        updateTenant.mutate(payload, {
            onSuccess: () => {
                // The new URL is persisted — only now is the previous object
                // safe to delete.
                if (previousLogoUrl && previousLogoUrl !== logoUrl) {
                    void deleteFile(previousLogoUrl);
                }
                if (previousStampUrl && previousStampUrl !== stampUrl) {
                    void deleteFile(previousStampUrl);
                }
            },
        });
    }

    const isPending = updateTenant.isPending || isUploading;

    if (isLoading) {
        return (
            <div className="space-y-6 max-w-4xl mx-auto">
                <PageHeader
                    icon={Building2}
                    title="Company Information"
                    description="View and update your company details."
                />
                <div className="space-y-6">
                    {Array.from({ length: 3 }).map((_, index) => (
                        <div key={index} className="glass-surface space-y-4 rounded-2xl border p-6">
                            <Skeleton className="h-5 w-40" />
                            <Skeleton className="h-4 w-64 max-w-full" />
                            <div className="grid grid-cols-1 gap-4 pt-2 md:grid-cols-2">
                                <Skeleton className="h-10 w-full" />
                                <Skeleton className="h-10 w-full" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <PageHeader
                icon={Building2}
                title="Company Information"
                description="View and update your company details."
            />

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <Stagger stagger={0.06} className="space-y-6">
                    <StaggerItem>
                    <Card>
                        <CardHeader>
                            <CardTitle>Basic Information</CardTitle>
                            <CardDescription>Your company name and business email.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Company Name</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Acme Corp" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="email"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Business Email</FormLabel>
                                            <FormControl>
                                                <Input type="email" placeholder="contact@acme.com" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </CardContent>
                    </Card>
                    </StaggerItem>

                    <StaggerItem>
                    <Card>
                        <CardHeader>
                            <CardTitle>Logo & Stamp</CardTitle>
                            <CardDescription>Upload your company logo and stamp for invoices.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <FormLabel>Logo (Optional)</FormLabel>
                                    <input
                                        type="file"
                                        accept=".png,.jpg,.jpeg,.svg"
                                        onChange={handleLogoFileChange}
                                        ref={fileInputRef}
                                        className="hidden"
                                        id="logo-upload-company"
                                    />
                                    {logoPreview ? (
                                        <div className="space-y-2">
                                            <div className="relative w-32 h-32 glass-subtle border rounded-xl overflow-hidden group">
                                                <img
                                                    src={logoPreview}
                                                    alt="Logo preview"
                                                    className="w-full h-full object-contain"
                                                />
                                                <Button
                                                    type="button"
                                                    variant="destructive"
                                                    size="icon"
                                                    className="absolute top-1 right-1 h-6 w-6"
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        clearSelectedLogo();
                                                    }}
                                                    disabled={isPending}
                                                >
                                                    <X className="h-3 w-3" />
                                                </Button>
                                            </div>
                                            <label
                                                htmlFor="logo-upload-company"
                                                className="block text-sm text-primary hover:text-primary/80 cursor-pointer transition-colors"
                                            >
                                                Click to replace image
                                            </label>
                                        </div>
                                    ) : (
                                        <label
                                            htmlFor="logo-upload-company"
                                            data-glass="upload"
                                            className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-border rounded-xl cursor-pointer hover:bg-accent/40 transition-colors"
                                        >
                                            <Upload className="w-8 h-8 text-muted-foreground mb-2" />
                                            <span className="text-sm text-muted-foreground">Click to upload</span>
                                            <span className="text-xs text-muted-foreground/80">PNG, JPG, SVG (max 5MB)</span>
                                        </label>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <FormLabel>Stamp (Optional)</FormLabel>
                                    <input
                                        type="file"
                                        accept=".png,.jpg,.jpeg,.svg"
                                        onChange={handleStampFileChange}
                                        ref={stampFileInputRef}
                                        className="hidden"
                                        id="stamp-upload-company"
                                    />
                                    {stampPreview ? (
                                        <div className="space-y-2">
                                            <div className="relative w-32 h-32 glass-subtle border rounded-xl overflow-hidden group">
                                                <img
                                                    src={stampPreview}
                                                    alt="Stamp preview"
                                                    className="w-full h-full object-contain"
                                                />
                                                <Button
                                                    type="button"
                                                    variant="destructive"
                                                    size="icon"
                                                    className="absolute top-1 right-1 h-6 w-6"
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        clearSelectedStamp();
                                                    }}
                                                    disabled={isPending}
                                                >
                                                    <X className="h-3 w-3" />
                                                </Button>
                                            </div>
                                            <label
                                                htmlFor="stamp-upload-company"
                                                className="block text-sm text-primary hover:text-primary/80 cursor-pointer transition-colors"
                                            >
                                                Click to replace image
                                            </label>
                                        </div>
                                    ) : (
                                        <label
                                            htmlFor="stamp-upload-company"
                                            data-glass="upload"
                                            className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-border rounded-xl cursor-pointer hover:bg-accent/40 transition-colors"
                                        >
                                            <Upload className="w-8 h-8 text-muted-foreground mb-2" />
                                            <span className="text-sm text-muted-foreground">Click to upload</span>
                                            <span className="text-xs text-muted-foreground/80">PNG, JPG, SVG (max 5MB)</span>
                                        </label>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    </StaggerItem>

                    <StaggerItem>
                    <Card>
                        <CardHeader>
                            <CardTitle>Address</CardTitle>
                            <CardDescription>Your company address for invoices.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <FormField
                                control={form.control}
                                name="address.street"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Street Address</FormLabel>
                                        <FormControl>
                                            <Input placeholder="123 Tech Lane" {...field} />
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
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

                    <StaggerItem>
                    <div className="flex justify-end gap-4">
                        <Button type="submit" disabled={isPending}>
                            {isPending ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                "Save Changes"
                            )}
                        </Button>
                    </div>
                    </StaggerItem>
                    </Stagger>
                </form>
            </Form>
        </div>
    );
}
