"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Shield, FileKey } from "lucide-react";
import { usePermissions } from "@/context/PermissionsContext";
import { PageHeader, Reveal } from "@/components/motion";

export default function AccessManagementLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const { hasPermission } = usePermissions();

    const tabs = [
        {
            name: "Role Permissions",
            href: "/dashboard/access-management/role-permissions",
            icon: Shield,
        },
        ...(hasPermission("can_create_tenants") ? [{
            name: "Permission Rules",
            href: "/dashboard/access-management/rules",
            icon: FileKey,
        }] : []),
    ];

    return (
        <div className="space-y-6">
            <PageHeader
                icon={Shield}
                title="Access Management"
                description="Manage role-based access control, permissions, and security policies."
            />

            <Reveal y={10} delay={0.04}>
            <div data-glass="tabbar" className="border-b border-border">
                <nav className="flex space-x-8" aria-label="Access Management">
                    {tabs.map((tab) => {
                        const isActive = pathname === tab.href || pathname.startsWith(tab.href + "/");
                        return (
                            <Link
                                key={tab.name}
                                href={tab.href}
                                aria-current={isActive ? "page" : undefined}
                                className={`flex items-center gap-2 py-3 px-1 border-b-2 text-sm font-medium transition-colors ${
                                    isActive
                                        ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                                        : "border-transparent text-muted-foreground hover:text-foreground"
                                }`}
                            >
                                <tab.icon className="h-4 w-4" />
                                {tab.name}
                            </Link>
                        );
                    })}
                </nav>
            </div>
            </Reveal>

            {children}
        </div>
    );
}
