"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { LayoutDashboard, Building2, Users, Shield, BookOpen, ScrollText, Network, FileKey, Package, Bot, ShieldAlert } from "lucide-react";

import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
} from "@/components/ui/sidebar";
import { usePermissions } from "@/context/PermissionsContext";
import { SPRING_SNAPPY } from "@/lib/motion";

const staticNavigation = [
    { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
];

const protectedNavigation = [
    { name: "Leads", href: "/dashboard/leads", icon: BookOpen, permission: "can_create_leads" },
    { name: "Lead Categories", href: "/dashboard/leads/categories", icon: ScrollText, permission: "can_create_lead-categories" },
    { name: "Lead Sources", href: "/dashboard/leads/sources", icon: Network, permission: "can_create_lead-sources" },
    { name: "Products", href: "/dashboard/products", icon: Package, permission: "can_create_products" },
    { name: "Tenants", href: "/dashboard/tenants", icon: Building2, permission: "can_create_tenants" },
    { name: "Users", href: "/dashboard/users", icon: Users, permission: "can_create_users" },
    { name: "Rate Limiting", href: "/dashboard/rate-limits", icon: ShieldAlert, permission: "can_view_rate-limits" },
    { name: "Role Permissions", href: "/dashboard/access-management/role-permissions", icon: Shield, permission: "can_view-roles_permissions" },
    { name: "Permission Rules", href: "/dashboard/access-management/rules", icon: FileKey, permission: "can_create_tenants" },
    { name: "Company Info", href: "/dashboard/company-info", icon: Building2, permission: "can_update_user-tenants" },
    { name: "AI Chat", href: "/dashboard/ai-chat", icon: Bot, permission: "can_chat_ai" },
];

export function AppSidebar() {
    const pathname = usePathname();
    const { hasPermission } = usePermissions();

    const visibleNavigation = protectedNavigation.filter((item) => {
        if (!item.permission) return true;
        return hasPermission(item.permission);
    });

    const allNavigation = [...staticNavigation, ...visibleNavigation];

    return (
        <Sidebar className="border-r border-border bg-background sidebar-glass">
            <SidebarHeader className="!h-16 flex items-center justify-start px-4 py-0 border-b border-border/70">
                <Link
                    href="/dashboard"
                    className="group/brand flex items-center w-full h-full rounded-xl outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background duration-200"
                >
                    <div className="bg-zinc-900 rounded-xl px-3 py-1.5 shadow-sm ring-1 ring-white/10 transition-transform duration-200 ease-[var(--ease-out-quint)] motion-safe:group-hover/brand:scale-[1.02]">
                        <Image src="/1.png" alt="ebusiness+" width={165} height={50} className="w-[165px] h-[45px] object-contain" />
                    </div>
                </Link>
            </SidebarHeader>
            <SidebarContent className="py-2">
                <SidebarGroup>
                    <SidebarGroupLabel className="text-muted-foreground font-medium text-[11px] uppercase tracking-[0.14em] px-4 mb-2">Platform Management</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu className="gap-1.5">
                            {allNavigation.map((item) => {
                                const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
                                return (
                                    <SidebarMenuItem key={item.name} data-active={isActive}>
                                        <SidebarMenuButton
                                            asChild
                                            isActive={isActive}
                                            tooltip={item.name}
                                            data-nav-pill={isActive ? "true" : undefined}
                                            className="group/nav relative isolate h-9 gap-2.5 rounded-xl px-3 py-2 mx-2 text-foreground/70 transition-[width,height,padding,color,background-color,box-shadow] duration-200 hover:text-foreground hover:bg-sidebar-accent/50 data-[active=true]:bg-transparent data-[active=true]:text-primary data-[active=true]:font-medium"
                                        >
                                            <Link href={item.href}>
                                                {isActive ? (
                                                    <motion.span
                                                        layoutId="nav-active-pill"
                                                        data-nav-active-pill=""
                                                        aria-hidden="true"
                                                        className="glass-pill pointer-events-none absolute inset-0 -z-10 rounded-xl"
                                                        transition={SPRING_SNAPPY}
                                                    />
                                                ) : null}
                                                <item.icon className="h-4 w-4 transition-transform duration-200 ease-[var(--ease-out-quint)] motion-safe:group-hover/menu-item:scale-110" />
                                                <span className="relative">{item.name}</span>
                                            </Link>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                );
                            })}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>
        </Sidebar >
    );
}
