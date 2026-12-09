import { z } from 'zod';

const nullableInt = z.number().int().nonnegative().nullable().optional();

const overviewEnvelopeSchema = z
  .object({
    data: z
      .object({
        services_total: nullableInt,
        active_services_total: nullableInt,
        advantages_total: nullableInt,
        gears_total: nullableInt,
        workflows_total: nullableInt,
        projects_total: nullableInt,
        share_links_total: nullableInt,
        active_share_links_total: nullableInt,
        multi_ip_warning_count: nullableInt,
      })
      .passthrough(),
  })
  .passthrough();

export interface DashboardOverviewSummary {
  servicesTotal: number | null;
  activeServicesTotal: number | null;
  advantagesTotal: number | null;
  gearsTotal: number | null;
  workflowsTotal: number | null;
  projectsTotal: number | null;
  shareLinksTotal: number | null;
  activeShareLinksTotal: number | null;
  multiIpWarningCount: number | null;
}

export const adminOverviewResponseSchema: z.ZodType<DashboardOverviewSummary> = z
  .unknown()
  .transform((payload, ctx) => {
    const parsed = overviewEnvelopeSchema.safeParse(payload);
    if (!parsed.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Format ringkasan dasbor tidak sesuai.',
      });
      return z.NEVER;
    }

    const d = parsed.data.data;
    return {
      servicesTotal: d.services_total ?? null,
      activeServicesTotal: d.active_services_total ?? null,
      advantagesTotal: d.advantages_total ?? null,
      gearsTotal: d.gears_total ?? null,
      workflowsTotal: d.workflows_total ?? null,
      projectsTotal: d.projects_total ?? null,
      shareLinksTotal: d.share_links_total ?? null,
      activeShareLinksTotal: d.active_share_links_total ?? null,
      multiIpWarningCount: d.multi_ip_warning_count ?? null,
    };
  });
