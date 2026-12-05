import type { Metadata } from 'next';
import { ProjectsPage } from '@/modules/dashboard/projects/pages/ProjectsPage';

export const metadata: Metadata = {
  title: 'Proyek & Media',
  description: 'Pengelolaan proyek, video highlight, dan galeri foto studio.',
};

export default function DashboardProjectsRoute() {
  return <ProjectsPage />;
}
