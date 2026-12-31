import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { apiClient } from "@/lib/api-client";
import { IPBlockStatusFilter, RateLimitListResponse } from "@/lib/rate-limits";
import { toast } from "sonner";

function getErrorMessage(error: unknown, fallback: string): string {
    if (isAxiosError(error)) {
        const data = error.response?.data as { error?: string } | undefined;
        if (data?.error) return data.error;
    }
    return fallback;
}

export function useRateLimits(params: {
    search?: string;
    status?: IPBlockStatusFilter;
    limit?: number;
    offset?: number;
}) {
    return useQuery({
        queryKey: ["rate-limits", params],
        queryFn: async () => {
            const res = await apiClient.get<RateLimitListResponse>("/security/rate-limits", {
                params: {
                    search: params.search || undefined,
                    status: params.status || undefined,
                    limit: params.limit ?? 10,
                    offset: params.offset ?? 0,
                },
            });
            return res.data;
        },
        refetchInterval: 15_000,
        placeholderData: (previous) => previous,
    });
}

export interface BlockIPInput {
    ip: string;
    reason?: string;
    duration_hours?: number;
}

export function useBlockIP() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data: BlockIPInput) => {
            const res = await apiClient.post("/security/rate-limits/block", data);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["rate-limits"] });
            toast.success("IP address blocked");
        },
        onError: (error: unknown) => {
            toast.error("Failed to block IP address", {
                description: getErrorMessage(error, "An unexpected error occurred"),
            });
        },
    });
}

export function useUnblockIP() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (ip: string) => {
            const res = await apiClient.post(`/security/rate-limits/${encodeURIComponent(ip)}/unblock`);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["rate-limits"] });
            toast.success("IP address unblocked");
        },
        onError: (error: unknown) => {
            toast.error("Failed to unblock IP address", {
                description: getErrorMessage(error, "An unexpected error occurred"),
            });
        },
    });
}
