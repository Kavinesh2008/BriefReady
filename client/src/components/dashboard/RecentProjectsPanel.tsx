import { ArrowRight, FileSearch, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  EmptyState,
  PrimaryButton,
  SecondaryButton,
  SectionHeader,
  StatusBadge,
  type StatusBadgeVariant,
} from '@/components/ui';
import type { DashboardProjectSummary, ProjectAnalysisStatus } from '@/types/dashboard';

export interface RecentProjectsPanelProps {
  projects: DashboardProjectSummary[];
}

const statusMeta: Record<ProjectAnalysisStatus, { label: string; variant: StatusBadgeVariant }> = {
  completed: { label: 'Completed', variant: 'confirmed' },
  analyzed: { label: 'Analyzed', variant: 'info' },
  in_progress: { label: 'In Progress', variant: 'unclear' },
  draft: { label: 'Draft', variant: 'neutral' },
};

export function RecentProjectsPanel({ projects }: RecentProjectsPanelProps) {
  const navigate = useNavigate();

  return (
    <section className="br-card flex flex-col p-6">
      <SectionHeader
        as="h3"
        title="Recent Projects"
        description="Track your latest client requests and verification statuses."
        actions={
          <SecondaryButton
            size="sm"
            variant="ghost"
            onClick={() => navigate('/projects')}
            rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
          >
            View All
          </SecondaryButton>
        }
      />

      {projects.length === 0 ? (
        <EmptyState
          compact
          className="mt-5 flex-1"
          icon={<FileSearch className="h-5 w-5" aria-hidden="true" />}
          title="No projects yet"
          description="Start your first analysis to see your projects here."
          action={
            <PrimaryButton
              size="sm"
              leftIcon={<Plus className="h-3.5 w-3.5" />}
              onClick={() => navigate('/analysis/new')}
            >
              New Analysis
            </PrimaryButton>
          }
        />
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[480px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border-subtle text-xs font-semibold text-text-secondary">
                <th className="pb-3 pr-4">Project Name</th>
                <th className="pb-3 pr-4">Category</th>
                <th className="pb-3 pr-4">Last Updated</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {projects.map((project) => {
                const status = statusMeta[project.status];
                return (
                  <tr key={project.id} className="transition-colors hover:bg-surface-base/70">
                    <td className="py-3.5 pr-4 font-semibold text-text-primary">{project.name}</td>
                    <td className="py-3.5 pr-4 text-text-secondary">{project.category}</td>
                    <td className="py-3.5 pr-4 text-text-secondary">{project.updatedAt}</td>
                    <td className="py-3.5 pr-4">
                      <StatusBadge dot variant={status.variant} label={status.label} />
                    </td>
                    <td className="py-3.5 text-right">
                      <SecondaryButton
                        size="sm"
                        variant="ghost"
                        onClick={() => navigate(`/projects`)}
                      >
                        View
                      </SecondaryButton>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
