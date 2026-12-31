import { z } from "zod";

export const IPBlockSchema = z.object({
    id: z.string(),
    ip: z.string(),
    reason: z.string(),
    requests_per_second: z.number(),
    blocked_by: z.string(),
    blocked_at: z.string(),
    blocked_until: z.string(),
    unblocked_at: z.string().nullable().optional(),
    unblocked_by: z.string().optional(),
    active: z.boolean(),
    created_at: z.string(),
    updated_at: z.string(),
});
export type IPBlock = z.infer<typeof IPBlockSchema>;

export const RateLimitSettingsSchema = z.object({
    requests_per_second: z.number(),
    window_seconds: z.number(),
    block_duration_hours: z.number(),
    min_block_duration_hours: z.number(),
});
export type RateLimitSettings = z.infer<typeof RateLimitSettingsSchema>;

export const RateLimitStatsSchema = z.object({
    active_blocks: z.number(),
    total_blocks: z.number(),
    blocked_requests: z.number(),
    total_requests: z.number(),
    tracked_ips: z.number(),
});
export type RateLimitStats = z.infer<typeof RateLimitStatsSchema>;

export const RateLimitListResponseSchema = z.object({
    data: z.array(IPBlockSchema),
    total: z.number(),
    offset: z.number(),
    limit: z.number(),
    settings: RateLimitSettingsSchema,
    stats: RateLimitStatsSchema,
});
export type RateLimitListResponse = z.infer<typeof RateLimitListResponseSchema>;

export type IPBlockStatusFilter = "" | "active" | "expired" | "unblocked";
