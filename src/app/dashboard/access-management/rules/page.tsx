"use client";

import { useState } from "react";
import { useAvailableRules, useDeleteRule, PermissionRule, ScopeType } from "@/hooks/usePermissions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { FileKey, Loader2, Plus, Search, Pencil, Trash2, Copy } from "lucide-react";
import { RuleFormModal } from "./components/RuleForm";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { AnimatedNumber, Reveal } from "@/components/motion";

export default function PermissionRulesPage() {
    const [searchTerm, setSearchTerm] = useState("");
    const [typeFilter, setTypeFilter] = useState<"all" | "system" | "custom">("all");
    const [scopeFilter, setScopeFilter] = useState<"all" | ScopeType>("all");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingRule, setEditingRule] = useState<PermissionRule | null>(null);
    const [duplicatingRule, setDuplicatingRule] = useState<PermissionRule | null>(null);
    const [deletingRule, setDeletingRule] = useState<PermissionRule | null>(null);

    const { data, isLoading, isError } = useAvailableRules();
    const deleteRule = useDeleteRule();

    // Flatten the grouped rules for display
    const allRules: PermissionRule[] = data?.resources?.flatMap((group) => group.rules) || [];

    // Filter rules
    const filteredRules = allRules.filter((rule) => {
        const matchesSearch =
            !searchTerm ||
            rule.resource.toLowerCase().includes(searchTerm.toLowerCase()) ||
            rule.resource_label.toLowerCase().includes(searchTerm.toLowerCase()) ||
            rule.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
            rule.action_label.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesType =
            typeFilter === "all" ||
            (typeFilter === "system" && rule.is_system) ||
            (typeFilter === "custom" && !rule.is_system);

        const matchesScope =
            scopeFilter === "all" ||
            rule.scope_type === scopeFilter;

        return matchesSearch && matchesType && matchesScope;
    });

    const handleEdit = (rule: PermissionRule) => {
        setEditingRule(rule);
        setIsModalOpen(true);
    };

    const handleDelete = (rule: PermissionRule) => {
        setDeletingRule(rule);
    };

    const handleDuplicate = (rule: PermissionRule) => {
        const { id: _id, ...rest } = rule;
        setDuplicatingRule({ ...rest, id: "" });
        setIsModalOpen(true);
    };

    const confirmDelete = () => {
        if (deletingRule?.id) {
            deleteRule.mutate(deletingRule.id, {
                onSuccess: () => setDeletingRule(null),
            });
        }
    };

    const handleModalClose = (open: boolean) => {
        if (!open) {
            setEditingRule(null);
            setDuplicatingRule(null);
        }
        setIsModalOpen(open);
    };

    return (
        <div className="space-y-6">
            <Reveal y={10} className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-xl font-semibold tracking-tight">Permission Rules</h2>
                    <p className="text-muted-foreground mt-1 text-sm">
                        Create and manage permission rules that can be assigned to roles.
                    </p>
                </div>
                <Button onClick={() => setIsModalOpen(true)}>
                    <Plus className="h-4 w-4" />
                    Add Rule
                </Button>
            </Reveal>

            <Reveal y={10} delay={0.04}>
            <div data-glass="filters" className="glass-subtle flex flex-col sm:flex-row gap-4 items-start sm:items-center rounded-2xl border p-3">
                <div className="relative flex-1 max-w-sm">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder="Search rules..."
                        className="pl-9"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex gap-2">
                    <Button
                        variant={typeFilter === "all" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setTypeFilter("all")}
                    >
                        All
                    </Button>
                    <Button
                        variant={typeFilter === "system" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setTypeFilter("system")}
                    >
                        System
                    </Button>
                    <Button
                        variant={typeFilter === "custom" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setTypeFilter("custom")}
                    >
                        Custom
                    </Button>
                    <span className="border-l border-border mx-2" />
                    <Button
                        variant={scopeFilter === "all" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setScopeFilter("all")}
                    >
                        All Scopes
                    </Button>
                    <Button
                        variant={scopeFilter === "none" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setScopeFilter("none")}
                    >
                        None
                    </Button>
                    <Button
                        variant={scopeFilter === "self" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setScopeFilter("self")}
                    >
                        Self
                    </Button>
                    <Button
                        variant={scopeFilter === "group" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setScopeFilter("group")}
                    >
                        Group
                    </Button>
                </div>
                <span className="glass-pill ml-auto inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground">
                    <AnimatedNumber
                        value={filteredRules.length}
                        ariaLabel={`${filteredRules.length} permission rules`}
                    />
                    <span>rules</span>
                </span>
            </div>
            </Reveal>

            <Reveal y={12} delay={0.08}>
            <div data-glass="table-panel" className="glass-surface rounded-2xl border shadow-sm w-full divide-y divide-border">
                {isLoading ? (
                    <div className="space-y-4 p-6">
                        {Array.from({ length: 6 }).map((_, index) => (
                            <div key={index} className="flex items-center gap-4">
                                <Skeleton className="h-4 w-1/5" />
                                <Skeleton className="h-4 w-1/5" />
                                <Skeleton className="h-4 flex-1" />
                                <Skeleton className="h-6 w-16 rounded-full" />
                                <Skeleton className="h-6 w-16 rounded-full" />
                            </div>
                        ))}
                    </div>
                ) : isError ? (
                    <div className="p-12 text-center text-red-500">Failed to load permission rules.</div>
                ) : filteredRules.length === 0 ? (
                    <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
                        <span className="glass-pill flex size-12 items-center justify-center rounded-2xl border text-muted-foreground">
                            <FileKey className="h-6 w-6" />
                        </span>
                        <div className="space-y-1">
                            <p className="font-medium text-foreground">No permission rules found.</p>
                            <p className="text-sm text-muted-foreground">Adjust your filters or create a new custom rule.</p>
                        </div>
                        <Button variant="outline" size="sm" onClick={() => setIsModalOpen(true)}>
                            <Plus className="h-4 w-4" />
                            Add Rule
                        </Button>
                    </div>
                ) : (
                    <div className="w-full overflow-auto">
                        <table data-glass="table" className="w-full text-sm text-left">
                            <thead className="text-xs text-muted-foreground glass-subtle uppercase border-b border-border">
                                <tr>
                                    <th className="px-6 py-4 font-medium">Resource</th>
                                    <th className="px-6 py-4 font-medium">Action</th>
                                    <th className="px-6 py-4 font-medium">Endpoint</th>
                                    <th className="px-6 py-4 font-medium">Scope</th>
                                    <th className="px-6 py-4 font-medium">Type</th>
                                    <th className="px-6 py-4 font-medium text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {filteredRules.map((rule) => (
                                    <tr
                                        key={rule.id}
                                        className="hover:bg-accent/40 transition-colors"
                                    >
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="font-medium text-foreground">
                                                    {rule.resource_label}
                                                </span>
                                                <span className="text-xs text-muted-foreground font-mono">
                                                    {rule.resource}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="text-foreground">
                                                    {rule.action_label}
                                                </span>
                                                <span className="text-xs text-muted-foreground font-mono">
                                                    {rule.action}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            {rule.method && rule.path ? (
                                                <div className="flex items-center gap-2">
                                                    <Badge variant="outline" className="font-mono text-xs">
                                                        {rule.method}
                                                    </Badge>
                                                    <span className="text-muted-foreground font-mono text-xs">
                                                        {rule.path}
                                                    </span>
                                                </div>
                                            ) : (
                                                <span className="text-muted-foreground/80 text-xs">Frontend only</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <Badge
                                                    variant={
                                                        rule.scope_type === "self"
                                                            ? "default"
                                                            : rule.scope_type === "group"
                                                            ? "outline"
                                                            : "secondary"
                                                    }
                                                    className={
                                                        rule.scope_type === "self"
                                                            ? "bg-primary/10 text-primary hover:bg-primary/10"
                                                            : rule.scope_type === "group"
                                                            ? "border-indigo-300 text-indigo-700 dark:border-indigo-500/30 dark:text-indigo-300"
                                                            : ""
                                                    }
                                                >
                                                    {rule.scope_type || "none"}
                                                </Badge>
                                                {rule.filter_field && (
                                                    <span className="text-xs text-muted-foreground" title={`Filter by ${rule.filter_field}`}>
                                                        ({rule.filter_field})
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <Badge variant={rule.is_system ? "secondary" : "default"}>
                                                {rule.is_system ? "System" : "Custom"}
                                            </Badge>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleDuplicate(rule)}
                                                >
                                                    <Copy className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleEdit(rule)}
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                                {!rule.is_system && (
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handleDelete(rule)}
                                                        className="text-red-500 hover:text-red-600"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
            </Reveal>

            <RuleFormModal
                open={isModalOpen}
                onOpenChange={handleModalClose}
                rule={editingRule || duplicatingRule}
            />

            <AlertDialog open={!!deletingRule} onOpenChange={() => setDeletingRule(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Permission Rule</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete the permission rule &quot;{deletingRule?.action_label}&quot;?
                            This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={confirmDelete}
                            className="bg-red-500 hover:bg-red-600"
                            disabled={deleteRule.isPending}
                        >
                            {deleteRule.isPending ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                "Delete"
                            )}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
