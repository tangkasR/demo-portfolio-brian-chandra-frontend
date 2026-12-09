import { apiRequest } from '@/lib/api-client';
import {
  adminOverviewResponseSchema,
  type DashboardOverviewSummary,
} from '@/modules/dashboard/overview/overview.schema';

export async function fetchDashboardOverview(
  signal?: AbortSignal,
): Promise<DashboardOverviewSummary> {
  return apiRequest('/api/admin/overview', {
    method: 'GET',
    auth: true,
    cache: 'no-store',
    signal,
    schema: adminOverviewResponseSchema,
  });
}
