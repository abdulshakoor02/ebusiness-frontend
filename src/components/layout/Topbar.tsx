"use client";

import { useSession, signOut } from "next-auth/react";
import { LogOut, User, Settings } from "lucide-react";
import { usePathname } from "next/navigation";
import React from "react";
import { clearPermissions } from "@/hooks/useMyPermissions";
import { ThemeToggle } from "./ThemeToggle";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SidebarTrigger } from "@/components/ui/sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

export function Topbar() {
  const { data: session } = useSession();
  const pathname = usePathname();

  const segments = pathname.split('/').filter(Boolean);
  const breadcrumbItems = segments.map((segment, index) => {
    const isLast = index === segments.length - 1;
    const href = `/${segments.slice(0, index + 1).join('/')}`;
    const label = segment.charAt(0).toUpperCase() + segment.slice(1);

    return { label, href, isLast };
  });

  return (
    <header className="sticky top-0 z-10 flex h-16 w-full items-center justify-between border-b border-border bg-background topbar-glass px-4 lg:px-6 transition-all duration-300">
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <SidebarTrigger className="-ml-2 h-8 w-8 rounded-lg text-muted-foreground transition-colors duration-200 hover:bg-accent/60 hover:text-foreground" />
        <div className="hidden min-w-0 sm:block">
          <Breadcrumb>
            <BreadcrumbList className="text-[13px]">
              {breadcrumbItems.map((item, index) => (
                <React.Fragment key={item.href}>
                  <BreadcrumbItem>
                    {item.isLast ? (
                      <BreadcrumbPage className="font-medium text-foreground">{item.label}</BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink href={item.href} className="text-muted-foreground transition-colors hover:text-foreground duration-200">{item.label}</BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                  {!item.isLast && <BreadcrumbSeparator />}
                </React.Fragment>
              ))}
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <ThemeToggle />
        <DropdownMenu>
          <DropdownMenuTrigger
            className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            suppressHydrationWarning
          >
            <Avatar className="h-8 w-8 cursor-pointer border border-border/80 shadow-sm ring-1 ring-background/60 transition-[opacity,box-shadow,transform] hover:opacity-90 hover:shadow-md motion-safe:hover:scale-105 duration-200">
              <AvatarImage src="" />
              <AvatarFallback className="bg-primary/10 text-primary text-sm font-semibold">
                {session?.user?.name?.charAt(0) || "U"}
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuLabel className="flex flex-col gap-0.5 py-2">
              <span className="text-sm font-medium">{session?.user?.name || "User"}</span>
              <span className="text-xs text-muted-foreground font-normal truncate">{session?.user?.email || "No email"}</span>
              <span className="text-xs text-blue-500 font-medium mt-1 uppercase tracking-wider">{session?.user?.role || "GUEST"}</span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <User className="mr-2 h-4 w-4" />
              <span>Profile</span>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Settings className="mr-2 h-4 w-4" />
              <span>Settings</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-red-500 focus:bg-red-50 dark:focus:bg-red-950/50 focus:text-red-600"
              onClick={() => {
                clearPermissions();
                signOut({ callbackUrl: "/" });
              }}
            >
              <LogOut className="mr-2 h-4 w-4" />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
