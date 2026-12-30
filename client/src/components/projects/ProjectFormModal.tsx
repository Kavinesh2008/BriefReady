import { AlertCircle } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  InputField,
  Modal,
  PrimaryButton,
  SecondaryButton,
  TextAreaField,
} from '@/components/ui';
import type {
  CreateProjectPayload,
  ProjectRecord,
  UpdateProjectPayload,
} from '@/types/project';

const PROJECT_CATEGORIES = [
  'Website',
  'Web App',
  'Mobile App',
  'E-Commerce',
  'Software',
  'AI Tool',
  'General',
];

export interface ProjectFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingProject?: ProjectRecord | null;
  onSubmit: (payload: CreateProjectPayload | UpdateProjectPayload) => Promise<void>;
}

export function ProjectFormModal({
  isOpen,
  onClose,
  editingProject,
  onSubmit,
}: ProjectFormModalProps) {
  const isEditing = Boolean(editingProject);

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Website');
  const [description, setDescription] = useState('');
  const [originalRequest, setOriginalRequest] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingProject) {
      setName(editingProject.name);
      setCategory(editingProject.category || 'General');
      setDescription(editingProject.description);
      setOriginalRequest(editingProject.originalRequest);
    } else {
      setName('');
      setCategory('Website');
      setDescription('');
      setOriginalRequest('');
    }
    setErrorMessage(null);
  }, [isOpen, editingProject]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      setErrorMessage('Project name must be at least 2 characters long.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        name: trimmedName,
        category: category.trim() || 'General',
        description: description.trim(),
        originalRequest: originalRequest.trim(),
      });
      onClose();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to save project. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title={isEditing ? 'Edit Project' : 'Create New Project'}
      description={
        isEditing
          ? 'Update the project details or original client request.'
          : 'Create a workspace entry for your client request before running analysis.'
      }
      footer={
        <>
          <SecondaryButton size="sm" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </SecondaryButton>
          <PrimaryButton
            size="sm"
            type="submit"
            form="project-form"
            isLoading={isSubmitting}
          >
            {isEditing ? 'Save Changes' : 'Create Project'}
          </PrimaryButton>
        </>
      }
    >
      <form id="project-form" onSubmit={(event) => void handleSubmit(event)} className="space-y-4">
        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-missing-500/25 bg-missing-50 px-3.5 py-2.5 text-xs font-medium text-missing-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <InputField
              label="Project Name"
              required
              placeholder="e.g. Smart Campus Portal"
              maxLength={120}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="project-category" className="block text-xs font-semibold text-text-primary">
              Category
            </label>
            <select
              id="project-category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="br-focus-ring h-10 w-full rounded-xl border border-border-subtle bg-white px-3 text-sm text-text-primary transition-colors hover:border-border-strong focus:border-violet-600"
            >
              {PROJECT_CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>

        <TextAreaField
          label="Short Description"
          rows={2}
          maxLength={1000}
          showCharCount
          placeholder="Brief summary of the project scope or goals (optional)"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />

        <TextAreaField
          label="Original Client Request"
          rows={5}
          maxLength={15000}
          showCharCount
          placeholder="Paste the client's original email, notes, or message here..."
          value={originalRequest}
          onChange={(event) => setOriginalRequest(event.target.value)}
        />
      </form>
    </Modal>
  );
}
