import { ArrowRight, FileSearch, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  EmptyState,
  LoadingState,
  PrimaryButton,
  SecondaryButton,
  SectionHeader,
  StatusBadge,
  type StatusBadgeVariant,
} from '@/components/ui';
import type { ProjectRecord, ProjectStatus } from '@/types/project';

export interface RecentProjectsPanelProps {
  projects: ProjectRecord[];
  isLoading?: boolean;
}

const statusBadgeVariant: Record<ProjectStatus, StatusBadgeVariant> = {
  Completed: 'confirmed',
  Analyzed: 'info',
  Draft: 'neutral',
};

function formatDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function RecentProjectsPanel({ projects, isLoading = false }: RecentProjectsPanelProps) {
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

      {isLoading ? (
        <LoadingState label="Loading recent projects..." />
      ) : projects.length === 0 ? (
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
              onClick={() => navigate('/projects')}
            >
              Create Project
            </PrimaryButton>
          }
        />
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[460px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border-subtle text-xs font-semibold text-text-secondary">
                <th className="pb-3 pr-4">Project Name</th>
                <th className="pb-3 pr-4">Category</th>
                <th className="pb-3 pr-4">Updated</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {projects.map((project) => (
                <tr key={project.id} className="transition-colors hover:bg-surface-base/70">
                  <td className="py-3.5 pr-4 font-semibold text-text-primary">{project.name}</td>
                  <td className="py-3.5 pr-4 text-xs text-text-secondary">{project.category}</td>
                  <td className="py-3.5 pr-4 text-xs text-text-secondary">
                    {formatDate(project.updatedAt)}
                  </td>
                  <td className="py-3.5 pr-4">
                    <StatusBadge
                      dot
                      variant={statusBadgeVariant[project.status]}
                      label={project.status}
                    />
                  </td>
                  <td className="py-3.5 text-right">
                    <SecondaryButton
                      size="sm"
                      variant="ghost"
                      onClick={() => navigate('/projects')}
                    >
                      View
                    </SecondaryButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
