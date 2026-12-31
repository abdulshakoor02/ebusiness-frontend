"use client";

import { useTenants } from "@/hooks/useTenants";
import { useCountries } from "@/hooks/useLeads";
import { Tenant } from "@/lib/schemas";
import { resolveFileUrl } from "@/lib/file-url";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Building2, Plus, Search, Pencil } from "lucide-react";
import { useState } from "react";
import { TenantFormModal } from "./components/TenantForm";
import { AnimatedNumber, PageHeader, Reveal } from "@/components/motion";

export default function TenantsPage() {
    const [searchTerm, setSearchTerm] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedTenant, setSelectedTenant] = useState<Tenant | undefined>();

    const { data: countriesData } = useCountries({ limit: 200 });
    const countries = countriesData?.data || [];
    
    const { data, isLoading, isError } = useTenants({ name: searchTerm || undefined });

    const getCountryName = (countryId?: string) => {
        if (!countryId) return "-";
        const country = countries.find(c => c.id === countryId);
        return country?.name || "-";
    };

    const formatTax = (tax?: number) => {
        if (!tax) return "-";
        return `${tax}%`;
    };

    return (
        <div className="space-y-6">
            <PageHeader
                icon={Building2}
                title="Tenants"
                description="Manage global organizations and their sub-resources."
                actions={
                    <Button onClick={() => {
                        setSelectedTenant(undefined);
                        setIsModalOpen(true);
                    }}>
                        <Plus className="h-4 w-4" />
                        Add Tenant
                    </Button>
                }
            />

            <Reveal y={12} delay={0.04}>
            <div data-glass="toolbar" className="glass-subtle flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3">
                <div className="relative flex-1 max-w-sm">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder="Search organizations..."
                        className="pl-9"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <span className="glass-pill inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground">
                    <AnimatedNumber
                        value={data?.total ?? data?.data?.length ?? 0}
                        ariaLabel={`${data?.total ?? data?.data?.length ?? 0} tenants`}
                    />
                    <span>tenants</span>
                </span>
            </div>
            </Reveal>

            <Reveal y={12} delay={0.08}>
            <div data-glass="table-panel" className="glass-surface rounded-2xl border shadow-sm w-full divide-y divide-border">
                {isLoading ? (
                    <div className="space-y-4 p-6">
                        {Array.from({ length: 6 }).map((_, index) => (
                            <div key={index} className="flex items-center gap-4">
                                <Skeleton className="h-8 w-8 rounded-full" />
                                <Skeleton className="h-4 w-1/4" />
                                <Skeleton className="h-4 flex-1" />
                                <Skeleton className="h-4 w-20" />
                            </div>
                        ))}
                    </div>
                ) : isError ? (
                    <div className="p-8 text-center text-red-500">Failed to load tenants. Please try again.</div>
                ) : data?.data?.length === 0 ? (
                    <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
                        <span className="glass-pill flex size-12 items-center justify-center rounded-2xl border text-muted-foreground">
                            <Building2 className="h-6 w-6" />
                        </span>
                        <div className="space-y-1">
                            <p className="font-medium text-foreground">No tenants found.</p>
                            <p className="text-sm text-muted-foreground">Try creating one!</p>
                        </div>
                        <Button variant="outline" size="sm" onClick={() => {
                            setSelectedTenant(undefined);
                            setIsModalOpen(true);
                        }}>
                            <Plus className="h-4 w-4" />
                            Add Tenant
                        </Button>
                    </div>
                ) : (
                    <div className="w-full overflow-auto">
                        <table data-glass="table" className="w-full text-sm text-left">
                            <thead className="text-xs text-muted-foreground glass-subtle uppercase border-b border-border">
                                <tr>
                                    <th className="px-6 py-4 font-medium">Organization</th>
                                    <th className="px-6 py-4 font-medium">Contact</th>
                                    <th className="px-6 py-4 font-medium">Country</th>
                                    <th className="px-6 py-4 font-medium">Tax %</th>
                                    <th className="px-6 py-4 font-medium">Next Invoice #</th>
                                    <th className="px-6 py-4 font-medium">Next Receipt #</th>
                                    <th className="px-6 py-4 font-medium">Created On</th>
                                    <th className="px-6 py-4 font-medium text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {data?.data?.map((tenant) => (
                                    <tr key={tenant.id} className="hover:bg-accent/40 transition-colors">
                                        <td className="px-6 py-4 font-medium text-foreground flex items-center gap-3">
                                            <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center font-bold text-xs uppercase overflow-hidden">
                                                {tenant.logo_url ? <img src={resolveFileUrl(tenant.logo_url) || ""} className="h-full w-full object-cover" alt="Logo" /> : tenant.name.substring(0, 2)}
                                            </div>
                                            {tenant.name}
                                        </td>
                                        <td className="px-6 py-4 text-muted-foreground">{tenant.email}</td>
                                        <td className="px-6 py-4 text-muted-foreground">
                                            {getCountryName(tenant.country_id)}
                                        </td>
                                        <td className="px-6 py-4 text-muted-foreground">
                                            {formatTax(tenant.tax)}
                                        </td>
                                        <td className="px-6 py-4 text-muted-foreground">
                                            {tenant.next_invoice_number || "-"}
                                        </td>
                                        <td className="px-6 py-4 text-muted-foreground">
                                            {tenant.next_receipt_number || "-"}
                                        </td>
                                        <td className="px-6 py-4 text-muted-foreground">
                                            {new Date(tenant.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <Button 
                                                variant="ghost" 
                                                size="sm"
                                                onClick={() => {
                                                    setSelectedTenant(tenant);
                                                    setIsModalOpen(true);
                                                }}
                                            >
                                                <Pencil className="h-4 w-4 mr-1" />
                                                Edit
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
            </Reveal>

            <TenantFormModal 
                open={isModalOpen} 
                onOpenChange={setIsModalOpen} 
                tenant={selectedTenant}
            />
        </div>
    );
}
