import { apiRequest, fetchAdminWithPublicFallback } from '@/lib/api-client';
import {
  adminSingleWorkflowEnvelopeSchema,
  adminWorkflowsEnvelopeSchema,
  type AdminWorkflow,
  type WorkflowFormValues,
} from '@/modules/dashboard/workflows/workflows.schema';

function buildWorkflowPayload(values: WorkflowFormValues) {
  return {
    step_number: values.step_number,
    title: values.title.trim(),
    description: values.description.trim() || null,
  };
}

export async function fetchAdminWorkflows(
  signal?: AbortSignal,
): Promise<AdminWorkflow[]> {
  return fetchAdminWithPublicFallback({
    adminPath: '/api/admin/workflows',
    publicPath: '/api/public/workflows',
    schema: adminWorkflowsEnvelopeSchema,
    signal,
  });
}

export async function createAdminWorkflow(
  values: WorkflowFormValues,
): Promise<AdminWorkflow> {
  return apiRequest('/api/admin/workflows', {
    method: 'POST',
    body: buildWorkflowPayload(values),
    auth: true,
    schema: adminSingleWorkflowEnvelopeSchema,
  });
}

export async function updateAdminWorkflow(input: {
  id: string;
  values: WorkflowFormValues;
}): Promise<AdminWorkflow> {
  return apiRequest(`/api/admin/workflows/${encodeURIComponent(input.id)}`, {
    method: 'PUT',
    body: buildWorkflowPayload(input.values),
    auth: true,
    schema: adminSingleWorkflowEnvelopeSchema,
  });
}

export async function deleteAdminWorkflow(id: string): Promise<void> {
  await apiRequest(`/api/admin/workflows/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    auth: true,
  });
}
