import { apiRequest } from '@/lib/api-client';
import {
  publicAdvantagesEnvelopeSchema,
  publicGearsEnvelopeSchema,
  publicHomeDataSchema,
  publicProfileEnvelopeSchema,
  publicProjectsEnvelopeSchema,
  publicServicesEnvelopeSchema,
  publicWorkflowsEnvelopeSchema,
  type PublicAdvantage,
  type PublicGear,
  type PublicHomeData,
  type PublicProfile,
  type PublicProject,
  type PublicService,
  type PublicWorkflow,
} from '@/modules/public/home/home.schema';

function sortByOrder<T extends { sort_order: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => a.sort_order - b.sort_order);
}

export async function fetchPublicProfile(
  signal?: AbortSignal,
): Promise<PublicProfile> {
  const res = await apiRequest('/api/public/profile', {
    method: 'GET',
    cache: 'no-store',
    signal,
    schema: publicProfileEnvelopeSchema,
  });
  return res.data;
}

export async function fetchPublicServices(
  signal?: AbortSignal,
): Promise<PublicService[]> {
  const res = await apiRequest('/api/public/services', {
    method: 'GET',
    cache: 'no-store',
    signal,
    schema: publicServicesEnvelopeSchema,
  });
  return sortByOrder(res.data.filter((item) => item.is_active !== false));
}

export async function fetchPublicAdvantages(
  signal?: AbortSignal,
): Promise<PublicAdvantage[]> {
  const res = await apiRequest('/api/public/advantages', {
    method: 'GET',
    cache: 'no-store',
    signal,
    schema: publicAdvantagesEnvelopeSchema,
  });
  return sortByOrder(res.data.filter((item) => item.is_active !== false));
}

export async function fetchPublicGears(
  signal?: AbortSignal,
): Promise<PublicGear[]> {
  const res = await apiRequest('/api/public/gears', {
    method: 'GET',
    cache: 'no-store',
    signal,
    schema: publicGearsEnvelopeSchema,
  });

  return sortByOrder(res.data.filter((gear) => gear.is_active !== false)).map(
    (gear) => ({
      ...gear,
      items: sortByOrder(gear.items.filter((item) => item.is_active !== false)),
    }),
  );
}

export async function fetchPublicWorkflows(
  signal?: AbortSignal,
): Promise<PublicWorkflow[]> {
  return apiRequest('/api/public/workflows', {
    method: 'GET',
    cache: 'no-store',
    signal,
    schema: publicWorkflowsEnvelopeSchema,
  });
}

export async function fetchPublicProjects(
  signal?: AbortSignal,
): Promise<PublicProject[]> {
  const res = await apiRequest('/api/public/projects', {
    method: 'GET',
    cache: 'no-store',
    signal,
    schema: publicProjectsEnvelopeSchema,
  });
  return sortByOrder(res.data);
}

export async function fetchPublicHomeData(
  signal?: AbortSignal,
): Promise<PublicHomeData> {
  const [profile, services, advantages, gears, workflows, projects] =
    await Promise.all([
      fetchPublicProfile(signal),
      fetchPublicServices(signal),
      fetchPublicAdvantages(signal),
      fetchPublicGears(signal),
      fetchPublicWorkflows(signal),
      fetchPublicProjects(signal),
    ]);

  return publicHomeDataSchema.parse({
    profile,
    services,
    advantages,
    gears,
    workflows,
    projects,
  });
}
