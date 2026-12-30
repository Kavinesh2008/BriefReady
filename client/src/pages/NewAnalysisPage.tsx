import { AlertCircle, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  InputField,
  PrimaryButton,
  SecondaryButton,
  SectionHeader,
  TextAreaField,
} from '@/components/ui';
import { createAnalysis } from '@/services/analysisService';
import { ApiClientError } from '@/services/apiClient';
import { createProject } from '@/services/projectService';

const MAX_REQUEST_LENGTH = 15000;
const MIN_REQUEST_NON_WS = 5;

const PROJECT_CATEGORIES = [
  'Website',
  'Mobile Application',
  'Software',
  'E-Commerce',
  'Other',
] as const;

export function NewAnalysisPage() {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [category, setCategory] = useState<string>('Website');
  const [description, setDescription] = useState('');
  const [originalRequest, setOriginalRequest] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusStep, setStatusStep] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      setErrorMessage('Please enter a project name (at least 2 characters).');
      return;
    }

    if (originalRequest.trim().length < MIN_REQUEST_NON_WS) {
      setErrorMessage(
        `Please paste the original client request (at least ${MIN_REQUEST_NON_WS} characters).`
      );
      return;
    }

    if (originalRequest.length > MAX_REQUEST_LENGTH) {
      setErrorMessage(
        `Original client request must be ${MAX_REQUEST_LENGTH.toLocaleString()} characters or fewer.`
      );
      return;
    }

    setIsSubmitting(true);
    try {
      setStatusStep('Creating project workspace...');
      // Preserve originalRequest verbatim — do not trim, rewrite, or summarize it.
      const projectRes = await createProject({
        name: trimmedName,
        category,
        description: description.trim(),
        originalRequest,
      });

      const createdProject = projectRes.data.project;

      setStatusStep('Extracting candidate requirements...');
      const analysisRes = await createAnalysis(createdProject.id, originalRequest);

      navigate(`/analyses/${analysisRes.data.analysis.id}`, { replace: false });
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message
          : 'Unable to submit this analysis right now. Please try again.';
      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
      setStatusStep(null);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <SectionHeader
        as="h1"
        title="New Analysis"
        description="Paste the client's original request to extract unverified candidate requirements backed by exact source quotations."
      />

      <form onSubmit={(event) => void handleSubmit(event)} className="space-y-6" noValidate>
        <div className="br-card space-y-6 p-6 sm:p-8">
          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-missing-500/25 bg-missing-50 px-4 py-3 text-xs font-medium text-missing-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Project Name & Description */}
          <div className="grid grid-cols-1 gap-5">
            <InputField
              label="Project Name"
              required
              maxLength={120}
              placeholder="e.g. Bakery Website Redesign"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />

            {/* Project Category Selector Chips */}
            <div className="space-y-2">
              <span className="block text-xs font-semibold text-text-primary">
                Project Category <span className="text-missing-600">*</span>
              </span>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Project category">
                {PROJECT_CATEGORIES.map((item) => {
                  const selected = category === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setCategory(item)}
                      className={[
                        'br-focus-ring rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all',
                        selected
                          ? 'border-violet-600 bg-violet-600 text-white shadow-sm shadow-violet-600/25'
                          : 'border-border-subtle bg-surface-base/70 text-text-secondary hover:border-violet-400/50 hover:bg-violet-50 hover:text-violet-700',
                      ].join(' ')}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            <TextAreaField
              label="Project Description (Optional)"
              rows={2}
              maxLength={1000}
              showCharCount
              placeholder="Add any internal context or brief summary about this project..."
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>

          {/* Original Client Request */}
          <div className="border-t border-border-subtle pt-5">
            <TextAreaField
              label="Original Client Request"
              required
              rows={8}
              maxLength={MAX_REQUEST_LENGTH}
              showCharCount
              placeholder="Paste the exact client message, email, or notes here. Wording, punctuation, capitalization, and line breaks are preserved verbatim."
              helperText="Avoid summarizing or rewriting the client's text so extracted quotations match the original source exactly."
              value={originalRequest}
              onChange={(event) => setOriginalRequest(event.target.value)}
            />
          </div>

          {/* Privacy & Evidence Note */}
          <div className="flex items-start gap-3 rounded-xl border border-violet-200 bg-violet-50/70 px-4 py-3 text-xs leading-relaxed text-text-secondary">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" aria-hidden="true" />
            <p>
              <strong className="font-semibold text-text-primary">Source Preservation Note:</strong>{' '}
              Your original client request is stored verbatim inside your private workspace so every
              candidate requirement can be traced back to an exact quotation. Candidate extraction
              does not automatically verify or confirm scope.
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse gap-3 border-t border-border-subtle pt-5 sm:flex-row sm:items-center sm:justify-between">
            <SecondaryButton
              type="button"
              variant="ghost"
              onClick={() => navigate(-1)}
              disabled={isSubmitting}
            >
              Cancel
            </SecondaryButton>

            <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:gap-3">
              {statusStep && (
                <span className="text-center text-xs font-medium text-violet-700 sm:text-left">
                  {statusStep}
                </span>
              )}
              <PrimaryButton
                type="submit"
                size="lg"
                isLoading={isSubmitting}
                leftIcon={<Sparkles className="h-4 w-4" />}
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                {isSubmitting ? 'Analyzing...' : 'Analyze Request'}
              </PrimaryButton>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
