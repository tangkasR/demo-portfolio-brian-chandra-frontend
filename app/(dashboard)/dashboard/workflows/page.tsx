import type { Metadata } from 'next';
import { WorkflowsPage } from '@/modules/dashboard/workflows/pages/WorkflowsPage';

export const metadata: Metadata = {
  title: 'Alur Kerja',
  description: 'Pengelolaan tahapan alur kerja studio Brian Chandra.',
};

export default function DashboardWorkflowsRoute() {
  return <WorkflowsPage />;
}
