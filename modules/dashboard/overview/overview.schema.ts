import { z } from 'zod';

const genericListEnvelopeSchema = z
  .object({
    data: z.array(z.record(z.string(), z.unknown())).optional(),
    meta: z
      .object({
        total: z.number().int().nonnegative().optional(),
      })
      .passthrough()
      .optional(),
  })
  .passthrough();

export const adminListResponseSchema = z
  .unknown()
  .transform((payload) => {
    if (Array.isArray(payload)) {
      return {
        items: payload.filter(
          (item): item is Record<string, unknown> =>
            Boolean(item) && typeof item === 'object',
        ),
        total: payload.length,
      };
    }

    const parsed = genericListEnvelopeSchema.safeParse(payload);
    if (!parsed.success) {
      return { items: [] as Record<string, unknown>[], total: 0 };
    }

    const items = parsed.data.data ?? [];
    const total = parsed.data.meta?.total ?? items.length;
    return { items, total };
  });

export interface DashboardOverviewSummary {
  servicesTotal: number;
  activeServicesTotal: number;
  advantagesTotal: number;
  gearsTotal: number;
  workflowsTotal: number;
  projectsTotal: number;
  shareLinksTotal: number;
  activeShareLinksTotal: number;
  multiIpWarningCount: number;
}
