import { ArrowRight, FileCheck2, MessageSquareQuote, Plus } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PrimaryButton,
  SecondaryButton,
  SectionHeader,
  StatusBadge,
} from '@/components/ui';
import { getProjectAnalyses } from '@/services/analysisService';
import { ApiClientError } from '@/services/apiClient';
import { getProjects } from '@/services/projectService';
import type { ProjectRecord } from '@/types/project';

interface WorkspaceHubPageProps {
  mode: 'reports' | 'questions';
}

export function WorkspaceHubPage({ mode }: WorkspaceHubPageProps) {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isReports = mode === 'reports';

  const loadProjects = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await getProjects({ page: 1, limit: 25 });
      setProjects(response.data.projects);
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : 'Unable to load your projects right now.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  const handleOpen = async (project: ProjectRecord) => {
    setOpeningId(project.id);
    setError(null);
    try {
      const response = await getProjectAnalyses(project.id);
      const latest = response.data.analyses[0];
      if (latest) {
        navigate(`/analyses/${latest.id}`);
      } else {
        navigate('/analysis/new');
      }
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : 'Unable to open analysis workspace.'
      );
    } finally {
      setOpeningId(null);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        as="h1"
        title={isReports ? 'Verification Reports' : 'Clarification Questions'}
        description={
          isReports
            ? 'Select a project to inspect its evidence-verified report, coverage, and PDF export.'
            : 'Select a project to review, edit, copy, or resolve prioritized client clarification questions.'
        }
        actions={
          <PrimaryButton
            size="sm"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => navigate('/analysis/new')}
          >
            New Analysis
          </PrimaryButton>
        }
      />

      <div className="br-card p-6">
        {isLoading ? (
          <LoadingState label="Loading your projects..." />
        ) : error ? (
          <ErrorState
            title="Could not load projects"
            message={error}
            onRetry={() => void loadProjects()}
          />
        ) : projects.length === 0 ? (
          <EmptyState
            icon={
              isReports ? (
                <FileCheck2 className="h-6 w-6" aria-hidden="true" />
              ) : (
                <MessageSquareQuote className="h-6 w-6" aria-hidden="true" />
              )
            }
            title="No analyzed projects yet"
            description="Create a project and submit a client request to open its verification workspace."
            action={
              <PrimaryButton size="sm" onClick={() => navigate('/analysis/new')}>
                Start New Analysis
              </PrimaryButton>
            }
          />
        ) : (
          <ul className="divide-y divide-border-subtle">
            {projects.map((project) => (
              <li
                key={project.id}
                className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-text-primary">{project.name}</p>
                    <StatusBadge
                      dot
                      variant={
                        project.status === 'Completed'
                          ? 'confirmed'
                          : project.status === 'Analyzed'
                            ? 'info'
                            : 'neutral'
                      }
                      label={project.status}
                    />
                  </div>
                  <p className="mt-0.5 text-xs text-text-secondary">
                    {project.category}
                    {project.description ? ` • ${project.description}` : ''}
                  </p>
                </div>

                <SecondaryButton
                  size="sm"
                  isLoading={openingId === project.id}
                  onClick={() => void handleOpen(project)}
                  rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                >
                  {isReports ? 'Open Report' : 'Open Questions'}
                </SecondaryButton>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
