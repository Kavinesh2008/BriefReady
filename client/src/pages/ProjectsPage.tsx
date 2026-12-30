import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FolderKanban,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ProjectFormModal } from '@/components/projects/ProjectFormModal';
import {
  ConfirmationDialog,
  EmptyState,
  ErrorState,
  IconButton,
  LoadingState,
  PrimaryButton,
  SearchBar,
  SecondaryButton,
  SectionHeader,
  StatusBadge,
  type StatusBadgeVariant,
} from '@/components/ui';
import { getProjectAnalyses } from '@/services/analysisService';
import { ApiClientError } from '@/services/apiClient';
import {
  createProject,
  deleteProject,
  getProjects,
  updateProject,
} from '@/services/projectService';
import type {
  CreateProjectPayload,
  ProjectPagination,
  ProjectRecord,
  ProjectStatus,
  UpdateProjectPayload,
} from '@/types/project';

const STATUS_FILTERS: Array<ProjectStatus | 'All'> = ['All', 'Draft', 'Analyzed', 'Completed'];

const STATUS_BADGE_MAP: Record<ProjectStatus, StatusBadgeVariant> = {
  Draft: 'neutral',
  Analyzed: 'info',
  Completed: 'confirmed',
};

function formatDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function ProjectsPage() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [pagination, setPagination] = useState<ProjectPagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'All'>('All');
  const [page, setPage] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectRecord | null>(null);

  const [openingId, setOpeningId] = useState<string | null>(null);
  const [projectToDelete, setProjectToDelete] = useState<ProjectRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleOpenWorkspace = async (project: ProjectRecord) => {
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

  // Debounce search input to avoid excessive API calls
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadProjects = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await getProjects({
        page,
        limit: 10,
        search: debouncedSearch || undefined,
        status: statusFilter,
      });
      setProjects(response.data.projects);
      setPagination(response.data.pagination);
    } catch (err) {
      const message =
        err instanceof ApiClientError ? err.message : 'Unable to load projects right now.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [page, debouncedSearch, statusFilter]);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  const handleOpenCreate = () => {
    setEditingProject(null);
    setFormModalOpen(true);
  };

  const handleOpenEdit = (project: ProjectRecord) => {
    setEditingProject(project);
    setFormModalOpen(true);
  };

  const handleSaveProject = async (payload: CreateProjectPayload | UpdateProjectPayload) => {
    if (editingProject) {
      await updateProject(editingProject.id, payload);
    } else {
      await createProject(payload as CreateProjectPayload);
    }
    await loadProjects();
  };

  const handleConfirmDelete = async () => {
    if (!projectToDelete) return;
    setIsDeleting(true);
    try {
      await deleteProject(projectToDelete.id);
      setProjectToDelete(null);
      if (projects.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        await loadProjects();
      }
    } catch (err) {
      const message =
        err instanceof ApiClientError ? err.message : 'Unable to delete project right now.';
      setError(message);
      setProjectToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const hasFilters = Boolean(debouncedSearch || statusFilter !== 'All');

  return (
    <div className="space-y-6">
      <SectionHeader
        as="h1"
        title="My Projects"
        description="Manage and track all your client requests and project briefs."
        actions={
          <PrimaryButton leftIcon={<Plus className="h-4 w-4" />} onClick={handleOpenCreate}>
            New Project
          </PrimaryButton>
        }
      />

      {/* Search & Status Filter Toolbar */}
      <div className="br-card flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between">
        <div className="w-full md:max-w-sm">
          <SearchBar
            value={searchInput}
            onChange={setSearchInput}
            onClear={() => setSearchInput('')}
            placeholder="Search by project name or category..."
            aria-label="Search projects"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_FILTERS.map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => {
                  setStatusFilter(status);
                  setPage(1);
                }}
                className={[
                  'br-focus-ring rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                  active
                    ? 'bg-violet-600 text-white shadow-xs'
                    : 'bg-surface-muted text-text-secondary hover:bg-violet-50 hover:text-violet-700',
                ].join(' ')}
              >
                {status}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <div className="br-card overflow-hidden">
        {isLoading ? (
          <LoadingState
            label="Loading projects..."
            description="Fetching your saved project workspaces."
          />
        ) : error ? (
          <div className="p-6">
            <ErrorState
              title="Could not load projects"
              message={error}
              onRetry={() => void loadProjects()}
            />
          </div>
        ) : projects.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<FolderKanban className="h-6 w-6" aria-hidden="true" />}
              title={hasFilters ? 'No matching projects found' : 'No projects yet'}
              description={
                hasFilters
                  ? 'Try adjusting your search query or clearing the status filter.'
                  : 'Create your first project to start capturing client requirements.'
              }
              action={
                hasFilters ? (
                  <SecondaryButton
                    size="sm"
                    onClick={() => {
                      setSearchInput('');
                      setStatusFilter('All');
                      setPage(1);
                    }}
                  >
                    Clear Filters
                  </SecondaryButton>
                ) : (
                  <PrimaryButton
                    size="sm"
                    leftIcon={<Plus className="h-4 w-4" />}
                    onClick={handleOpenCreate}
                  >
                    Create First Project
                  </PrimaryButton>
                )
              }
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border-subtle bg-surface-base/70 text-xs font-semibold text-text-secondary">
                    <th className="px-6 py-3.5">Project</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Last Updated</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {projects.map((project) => (
                    <tr
                      key={project.id}
                      className="transition-colors hover:bg-surface-base/60"
                    >
                      <td className="px-6 py-4">
                        <p className="font-semibold text-text-primary">{project.name}</p>
                        {project.description && (
                          <p className="mt-0.5 line-clamp-1 max-w-md text-xs text-text-secondary">
                            {project.description}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-4 text-xs font-medium text-text-secondary">
                        {project.category}
                      </td>
                      <td className="px-4 py-4">
                        <StatusBadge
                          dot
                          variant={STATUS_BADGE_MAP[project.status]}
                          label={project.status}
                        />
                      </td>
                      <td className="px-4 py-4 text-xs text-text-secondary">
                        {formatDate(project.updatedAt)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <SecondaryButton
                            size="sm"
                            variant="ghost"
                            isLoading={openingId === project.id}
                            onClick={() => void handleOpenWorkspace(project)}
                            leftIcon={<ExternalLink className="h-3.5 w-3.5" />}
                          >
                            Open
                          </SecondaryButton>
                          <IconButton
                            label={`Edit ${project.name}`}
                            variant="ghost"
                            size="sm"
                            onClick={() => handleOpenEdit(project)}
                            icon={<Pencil className="h-3.5 w-3.5" />}
                          />
                          <IconButton
                            label={`Delete ${project.name}`}
                            variant="ghost"
                            size="sm"
                            onClick={() => setProjectToDelete(project)}
                            className="hover:!bg-missing-50 hover:!text-missing-600"
                            icon={<Trash2 className="h-3.5 w-3.5" />}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between gap-3 border-t border-border-subtle px-6 py-3.5 text-xs text-text-secondary">
                <span>
                  Page <strong className="text-text-primary">{pagination.page}</strong> of{' '}
                  <strong className="text-text-primary">{pagination.totalPages}</strong> (
                  {pagination.total} total)
                </span>
                <div className="flex items-center gap-1.5">
                  <SecondaryButton
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                    leftIcon={<ChevronLeft className="h-3.5 w-3.5" />}
                  >
                    Previous
                  </SecondaryButton>
                  <SecondaryButton
                    size="sm"
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage((prev) => Math.min(pagination.totalPages, prev + 1))}
                    rightIcon={<ChevronRight className="h-3.5 w-3.5" />}
                  >
                    Next
                  </SecondaryButton>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Create / Edit Modal */}
      <ProjectFormModal
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        editingProject={editingProject}
        onSubmit={handleSaveProject}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={Boolean(projectToDelete)}
        onClose={() => setProjectToDelete(null)}
        onConfirm={() => void handleConfirmDelete()}
        variant="danger"
        isConfirming={isDeleting}
        title="Delete Project"
        confirmLabel="Delete Project"
        description={
          projectToDelete
            ? `Are you sure you want to permanently delete "${projectToDelete.name}"? Any associated analysis records will also be removed.`
            : ''
        }
      />
    </div>
  );
}
