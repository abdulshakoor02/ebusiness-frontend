"use client";

import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { PermissionsProvider } from "@/context/PermissionsContext";
import { AmbientBackground } from "@/components/motion";
import "./dashboard.css";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <SidebarProvider>
            <PermissionsProvider>
                <AppSidebar />
                <div data-glass="canvas" className="flex flex-col flex-1 min-h-screen bg-background relative">
                    <Topbar />
                    <main className="flex-1 p-6 lg:p-8 animate-in fade-in slide-in-from-bottom-2 duration-500 relative z-10">
                        {children}
                    </main>
                </div>
                {/* Light mode hides [data-glass="ambient"] via light-glass.css;
                    dark mode gets the slow blue/indigo/emerald ambient layer. */}
                <AmbientBackground />
            </PermissionsProvider>
        </SidebarProvider>
    );
}
