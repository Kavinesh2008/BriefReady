import type { AnalysisRecord } from '@/types/analysis';
import type { ProjectRecord } from '@/types/project';

export interface PrintableReportProps {
  analysis: AnalysisRecord;
  project: ProjectRecord | null;
}

export function PrintableReport({ analysis, project }: PrintableReportProps) {
  const confirmed = analysis.requirements.filter((r) => r.status === 'Confirmed');
  const unclear = analysis.requirements.filter((r) => r.status === 'Unclear');
  const missing = analysis.requirements.filter((r) => r.status === 'Missing');

  return (
    <article className="print-only space-y-6 p-4 text-text-primary">
      <div className="border-b-2 border-violet-600 pb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-violet-700">
          BriefReady — Verified Scope Intelligence (VSI)
        </p>
        <h1 className="mt-1 text-2xl font-bold">{project?.name ?? 'Project Analysis Report'}</h1>
        <p className="mt-1 text-xs text-text-secondary">
          Category: {project?.category ?? 'General'} • Status: {analysis.analysisStatus} • Brief v
          {analysis.briefVersion || 0} ({analysis.briefStatus || 'Draft'})
        </p>
      </div>

      <section className="print-break-inside-avoid">
        <h2 className="text-base font-bold">Original Client Request (Verbatim)</h2>
        <pre className="mt-2 whitespace-pre-wrap break-words rounded-lg border border-border-subtle bg-surface-base p-3 font-sans text-xs leading-relaxed">
          {analysis.originalRequest}
        </pre>
      </section>

      <section className="grid grid-cols-3 gap-3 print-break-inside-avoid">
        <div className="rounded-lg border border-confirmed-500/30 p-3">
          <p className="text-xs font-semibold text-confirmed-700">Confirmed</p>
          <p className="text-xl font-bold">{confirmed.length}</p>
        </div>
        <div className="rounded-lg border border-unclear-500/30 p-3">
          <p className="text-xs font-semibold text-unclear-700">Unclear</p>
          <p className="text-xl font-bold">{unclear.length}</p>
        </div>
        <div className="rounded-lg border border-missing-500/30 p-3">
          <p className="text-xs font-semibold text-missing-700">Missing</p>
          <p className="text-xl font-bold">{missing.length}</p>
        </div>
      </section>

      <section>
        <h2 className="text-base font-bold">Confirmed Requirements</h2>
        {confirmed.length === 0 ? (
          <p className="mt-1 text-xs text-text-secondary">None confirmed yet.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {confirmed.map((r, i) => (
              <li key={i} className="print-break-inside-avoid rounded border border-border-subtle p-2.5 text-xs">
                <p className="font-bold">{r.title}</p>
                <p className="mt-0.5 text-text-secondary">{r.description}</p>
                {r.sourceEvidence && (
                  <p className="mt-1 italic text-violet-700">&ldquo;{r.sourceEvidence}&rdquo;</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-base font-bold">Unclear Requirements</h2>
        {unclear.length === 0 ? (
          <p className="mt-1 text-xs text-text-secondary">None.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {unclear.map((r, i) => (
              <li key={i} className="print-break-inside-avoid rounded border border-border-subtle p-2.5 text-xs">
                <p className="font-bold">{r.title}</p>
                <p className="mt-0.5 text-text-secondary">{r.classificationReason || r.verificationReason}</p>
                {r.sourceEvidence && (
                  <p className="mt-1 italic text-violet-700">&ldquo;{r.sourceEvidence}&rdquo;</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-base font-bold">Missing Project Decisions</h2>
        {missing.length === 0 ? (
          <p className="mt-1 text-xs text-text-secondary">None.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {missing.map((r, i) => (
              <li key={i} className="print-break-inside-avoid rounded border border-border-subtle p-2.5 text-xs">
                <p className="font-bold">{r.title}</p>
                <p className="mt-0.5 text-text-secondary">{r.classificationReason || r.description}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {(analysis.clarificationQuestions ?? []).length > 0 && (
        <section>
          <h2 className="text-base font-bold">Clarification Questions</h2>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-xs">
            {analysis.clarificationQuestions.map((q, i) => (
              <li key={i}>
                <strong>[{q.priority} • {q.status}]</strong> {q.question}
              </li>
            ))}
          </ol>
        </section>
      )}

      {analysis.briefSections && (
        <section className="print-page-break space-y-2 text-xs">
          <h2 className="text-base font-bold">
            Project Brief (v{analysis.briefVersion} — {analysis.briefStatus})
          </h2>
          <p><strong>Summary:</strong> {analysis.briefSections.projectOverview.summary}</p>
          <p><strong>Objective:</strong> {analysis.briefSections.projectOverview.objective}</p>
          <p><strong>Client Responsibilities:</strong> {analysis.briefSections.responsibilities.client}</p>
          <p><strong>Developer Responsibilities:</strong> {analysis.briefSections.responsibilities.developer}</p>
          <p><strong>Acceptance Criteria:</strong> {analysis.briefSections.acceptanceCriteria}</p>
        </section>
      )}
    </article>
  );
}
