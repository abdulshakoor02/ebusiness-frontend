"use client";

import { useUsers } from "@/hooks/useUsers";
import { User } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Search, Shield, User as UserIcon, Users } from "lucide-react";
import { useState } from "react";
import { UserFormModal } from "./components/UserForm";
import { AnimatedNumber, PageHeader, Reveal } from "@/components/motion";

export default function UsersPage() {
    const [searchTerm, setSearchTerm] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | undefined>();

    const { data, isLoading, isError } = useUsers({ name: searchTerm || undefined });

    const handleEdit = (user: User) => {
        setSelectedUser(user);
        setIsModalOpen(true);
    };

    const handleCreate = () => {
        setSelectedUser(undefined);
        setIsModalOpen(true);
    };

    return (
        <div className="space-y-6">
            <PageHeader
                icon={Users}
                title="Users"
                description="Manage platform users, roles, and organizational access."
                actions={
                    <Button onClick={handleCreate}>
                        <Plus className="h-4 w-4" />
                        Add User
                    </Button>
                }
            />

            <Reveal y={12} delay={0.04}>
            <div data-glass="toolbar" className="glass-subtle flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3">
                <div className="relative flex-1 max-w-sm">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder="Search users by name..."
                        className="pl-9"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <span className="glass-pill inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground">
                    <AnimatedNumber
                        value={data?.total ?? data?.data?.length ?? 0}
                        ariaLabel={`${data?.total ?? data?.data?.length ?? 0} users`}
                    />
                    <span>users</span>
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
                    <div className="p-8 text-center text-red-500">Failed to load users. Please try again.</div>
                ) : data?.data?.length === 0 ? (
                    <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
                        <span className="glass-pill flex size-12 items-center justify-center rounded-2xl border text-muted-foreground">
                            <Users className="h-6 w-6" />
                        </span>
                        <div className="space-y-1">
                            <p className="font-medium text-foreground">No users found.</p>
                            <p className="text-sm text-muted-foreground">Try creating one!</p>
                        </div>
                        <Button variant="outline" size="sm" onClick={handleCreate}>
                            <Plus className="h-4 w-4" />
                            Add User
                        </Button>
                    </div>
                ) : (
                    <div className="w-full overflow-auto">
                        <table data-glass="table" className="w-full text-sm text-left">
                            <thead className="text-xs text-muted-foreground glass-subtle uppercase border-b border-border">
                                <tr>
                                    <th className="px-6 py-4 font-medium">User Profile</th>
                                    <th className="px-6 py-4 font-medium">Role</th>
                                    <th className="px-6 py-4 font-medium">Organization (Tenant ID)</th>
                                    <th className="px-6 py-4 font-medium">Joined On</th>
                                    <th className="px-6 py-4 font-medium text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {data?.data?.map((u) => (
                                    <tr key={u.id} className="hover:bg-accent/40 transition-colors">
                                        <td className="px-6 py-4 font-medium text-foreground flex items-center gap-3">
                                            <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center font-bold text-xs uppercase text-muted-foreground">
                                                {u.name.substring(0, 2)}
                                            </div>
                                            <div className="flex flex-col">
                                                <span>{u.name}</span>
                                                <span className="text-xs text-muted-foreground font-normal">{u.email}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="glass-pill flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-full w-fit border text-foreground">
                                                {u.role === "super_admin" || u.role === "admin" ? (
                                                    <Shield className="h-3 w-3 text-indigo-500" />
                                                ) : (
                                                    <UserIcon className="h-3 w-3 text-emerald-500" />
                                                )}
                                                {u.role.replace("_", " ")}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-muted-foreground font-mono text-xs">
                                            {u.tenant_id}
                                        </td>
                                        <td className="px-6 py-4 text-muted-foreground">
                                            {new Date(u.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <Button variant="ghost" size="sm" onClick={() => handleEdit(u)}>Edit</Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
            </Reveal>

            <UserFormModal open={isModalOpen} onOpenChange={setIsModalOpen} user={selectedUser} />
        </div>
    );
}
