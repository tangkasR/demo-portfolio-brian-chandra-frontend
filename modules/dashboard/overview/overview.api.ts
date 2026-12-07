import { apiRequest, fetchAdminWithPublicFallback } from '@/lib/api-client';
import {
  adminListResponseSchema,
  type DashboardOverviewSummary,
} from '@/modules/dashboard/overview/overview.schema';

function countActive(items: Record<string, unknown>[]): number {
  return items.filter((item) => item.is_active !== false).length;
}

function isShareLinkActive(item: Record<string, unknown>): boolean {
  if (item.is_active === false || item.is_revoked === true) {
    return false;
  }
  if (typeof item.expires_at === 'string') {
    const exp = Date.parse(item.expires_at);
    if (!Number.isNaN(exp) && exp < Date.now()) {
      return false;
    }
  }
  return true;
}

function hasMultiIpWarning(item: Record<string, unknown>): boolean {
  if (item.multi_ip_warning === true || item.has_multi_ip_warning === true) {
    return true;
  }
  if (typeof item.unique_ip_count === 'number' && item.unique_ip_count > 1) {
    return true;
  }
  if (typeof item.ip_count === 'number' && item.ip_count > 1) {
    return true;
  }
  if (Array.isArray(item.ip_rules) && item.ip_rules.length > 1) {
    return true;
  }
  if (Array.isArray(item.ip_logs) && item.ip_logs.length > 1) {
    return true;
  }
  return false;
}

async function fetchSafeListWithFallback(
  adminPath: string,
  publicPath: string,
  signal?: AbortSignal,
) {
  return fetchAdminWithPublicFallback({
    adminPath,
    publicPath,
    schema: adminListResponseSchema,
    signal,
  });
}

async function fetchSafeAdminOnlyList(path: string, signal?: AbortSignal) {
  return apiRequest(path, {
    method: 'GET',
    auth: true,
    cache: 'no-store',
    signal,
    schema: adminListResponseSchema,
  });
}

export async function fetchDashboardOverview(
  signal?: AbortSignal,
): Promise<DashboardOverviewSummary> {
  const [servicesRes, advantagesRes, gearsRes, workflowsRes, projectsRes, shareRes] =
    await Promise.allSettled([
      fetchSafeListWithFallback('/api/admin/services', '/api/public/services', signal),
      fetchSafeListWithFallback('/api/admin/advantages', '/api/public/advantages', signal),
      fetchSafeListWithFallback('/api/admin/gears', '/api/public/gears', signal),
      fetchSafeListWithFallback('/api/admin/workflows', '/api/public/workflows', signal),
      fetchSafeListWithFallback('/api/admin/projects', '/api/public/projects', signal),
      fetchSafeAdminOnlyList('/api/admin/share-links', signal),
    ]);

  const services =
    servicesRes.status === 'fulfilled'
      ? servicesRes.value
      : { items: [], total: 0 };
  const advantages =
    advantagesRes.status === 'fulfilled'
      ? advantagesRes.value
      : { items: [], total: 0 };
  const gears =
    gearsRes.status === 'fulfilled' ? gearsRes.value : { items: [], total: 0 };
  const workflows =
    workflowsRes.status === 'fulfilled'
      ? workflowsRes.value
      : { items: [], total: 0 };
  const projects =
    projectsRes.status === 'fulfilled'
      ? projectsRes.value
      : { items: [], total: 0 };
  const shareLinks =
    shareRes.status === 'fulfilled' ? shareRes.value : { items: [], total: 0 };

  return {
    servicesTotal: services.total,
    activeServicesTotal: countActive(services.items),
    advantagesTotal: advantages.total,
    gearsTotal: gears.total,
    workflowsTotal: workflows.total,
    projectsTotal: projects.total,
    shareLinksTotal: shareLinks.total,
    activeShareLinksTotal: shareLinks.items.filter(isShareLinkActive).length,
    multiIpWarningCount: shareLinks.items.filter(hasMultiIpWarning).length,
  };
}
