"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import Image from "next/image";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";

interface AuthShellProps {
    title: string;
    subtitle: string;
    children: ReactNode;
}

/**
 * Split-screen frame shared by the sign-in and sign-up pages.
 */
export function AuthShell({ title, subtitle, children }: AuthShellProps) {
    // Render only after hydration so the theme toggle and date never cause a
    // server/client markup mismatch.
    const mounted = useSyncExternalStore(
        () => () => {},
        () => true,
        () => false,
    );

    if (!mounted) return null;

    return (
        <div data-glass="canvas" className="min-h-screen w-full bg-background text-foreground flex select-none">
            <Stagger
                data-glass="brand"
                delay={0.05}
                stagger={0.08}
                className="hidden lg:flex flex-col justify-between w-1/2 p-12 bg-card border-r border-border relative overflow-hidden"
            >
                <div data-glass="ambient" className="absolute inset-0 bg-gradient-to-br from-muted/30 via-background to-background pointer-events-none" />
                <div data-glass="ambient" className="absolute -top-[25%] -left-[15%] w-[60%] h-[60%] rounded-full bg-blue-500/[0.06] blur-[160px] pointer-events-none" />
                <div data-glass="ambient" className="absolute bottom-[-10%] right-[-5%] w-[70%] h-[50%] rounded-full bg-indigo-500/[0.05] blur-[180px] pointer-events-none" />
                <div data-glass="ambient" className="absolute top-[40%] left-[30%] w-[40%] h-[40%] rounded-full bg-emerald-500/[0.03] blur-[140px] pointer-events-none" />

                <StaggerItem y={16} className="z-10 flex w-full justify-center mt-8 mb-4">
                    <Image data-glass="brand-logo" src="/1.png" alt="ebusiness+" width={360} height={99} className="rounded-2xl w-[360px] h-[99px] object-contain" />
                </StaggerItem>

                <StaggerItem y={16} className="z-10 max-w-md">
                    <h1 className="text-5xl font-medium tracking-tight mb-6 leading-[1.1]">
                        Manage your entire enterprise in one cohesive operating system.
                    </h1>
                    <p className="text-muted-foreground text-lg leading-relaxed">
                        Ebusiness provides an elegant, scalable, and powerful platform to manage
                        tenants, users, and resources globally.
                    </p>
                </StaggerItem>

                <StaggerItem y={8} className="z-10 text-muted-foreground text-sm">
                    &copy; {new Date().getFullYear()} Ebusiness. All rights reserved.
                </StaggerItem>
            </Stagger>

            <div data-glass="auth-content" className="w-full lg:w-1/2 flex items-center justify-center p-8 relative">
                <div className="absolute top-4 right-4 z-10">
                    <ThemeToggle />
                </div>
                <Reveal
                    data-glass="auth-panel"
                    y={16}
                    delay={0.08}
                    className="w-full max-w-sm"
                >
                    <Stagger delay={0.1} stagger={0.06}>
                        <StaggerItem className="flex flex-col items-center lg:items-start text-center lg:text-left mb-8">
                            <div className="lg:hidden mb-6">
                                <Image src="/ebusiness_logo.jpeg" alt="ebusiness+" width={200} height={55} className="rounded-xl w-[200px] h-[55px] object-contain" />
                            </div>
                            <h2 className="text-3xl font-semibold tracking-tight mb-2">{title}</h2>
                            <p className="text-muted-foreground">{subtitle}</p>
                        </StaggerItem>
                        <StaggerItem>
                            {children}
                        </StaggerItem>
                    </Stagger>
                </Reveal>
            </div>
        </div>
    );
}
