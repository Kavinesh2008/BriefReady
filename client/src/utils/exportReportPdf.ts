import { jsPDF } from 'jspdf';
import type { AnalysisRecord } from '@/types/analysis';
import type { ProjectRecord } from '@/types/project';

const NAVY = [16, 23, 53] as const;
const VIOLET = [113, 56, 232] as const;
const TEXT_PRIMARY = [23, 26, 53] as const;
const TEXT_SECONDARY = [115, 120, 149] as const;
const CONFIRMED = [4, 120, 87] as const;
const UNCLEAR = [180, 83, 9] as const;
const MISSING = [185, 28, 28] as const;

export function exportAnalysisReportPdf(
  analysis: AnalysisRecord,
  project: ProjectRecord | null
): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 48;
  const maxWidth = pageWidth - marginX * 2;
  let y = 52;

  const ensureSpace = (needed = 40) => {
    if (y + needed > pageHeight - 56) {
      doc.addPage();
      y = 52;
    }
  };

  const addSectionTitle = (title: string) => {
    ensureSpace(44);
    y += 12;
    doc.setDrawColor(...VIOLET);
    doc.setLineWidth(1.5);
    doc.line(marginX, y, marginX + 28, y);
    y += 14;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(...NAVY);
    doc.text(title, marginX, y);
    y += 16;
  };

  const addParagraph = (
    text: string,
    opts?: { size?: number; color?: readonly [number, number, number]; bold?: boolean; indent?: number }
  ) => {
    const size = opts?.size ?? 10;
    const color = opts?.color ?? TEXT_PRIMARY;
    const indent = opts?.indent ?? 0;
    doc.setFont('helvetica', opts?.bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(text || '—', maxWidth - indent) as string[];
    for (const line of lines) {
      ensureSpace(size + 6);
      doc.text(line, marginX + indent, y);
      y += size + 4;
    }
  };

  // Header Banner
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, pageWidth, 108, 'F');
  doc.setFillColor(...VIOLET);
  doc.rect(0, 104, pageWidth, 4, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(255, 255, 255);
  doc.text('BriefReady', marginX, 46);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(200, 195, 240);
  doc.text('Verified Scope Intelligence (VSI) — Project Analysis Report', marginX, 64);

  const generatedStr = `Generated: ${new Date().toLocaleDateString()} | Brief v${analysis.briefVersion || 0} (${analysis.briefStatus || 'Draft'})`;
  doc.setFontSize(9);
  doc.text(generatedStr, marginX, 84);

  y = 136;

  // 1. Project Information
  addSectionTitle('1. Project Information');
  addParagraph(`Project Name: ${project?.name ?? 'Untitled Project'}`, { bold: true, size: 11 });
  addParagraph(`Category: ${project?.category ?? 'General'} | Analysis Status: ${analysis.analysisStatus}`);
  if (project?.description) {
    addParagraph(`Description: ${project.description}`, { color: TEXT_SECONDARY });
  }

  // Summary metrics row
  y += 6;
  ensureSpace(56);
  const confirmed = analysis.requirements.filter((r) => r.status === 'Confirmed');
  const unclear = analysis.requirements.filter((r) => r.status === 'Unclear');
  const missing = analysis.requirements.filter((r) => r.status === 'Missing');
  const pendingQuestions = analysis.clarificationQuestions.filter((q) => q.status === 'Pending');

  const cardW = (maxWidth - 24) / 4;
  const metrics: Array<{ label: string; value: string; color: readonly [number, number, number] }> = [
    { label: 'Confirmed', value: String(confirmed.length), color: CONFIRMED },
    { label: 'Unclear', value: String(unclear.length), color: UNCLEAR },
    { label: 'Missing', value: String(missing.length), color: MISSING },
    { label: 'Pending Qs', value: String(pendingQuestions.length), color: VIOLET },
  ];
  metrics.forEach((m, i) => {
    const x = marginX + i * (cardW + 8);
    doc.setFillColor(245, 246, 255);
    doc.roundedRect(x, y, cardW, 46, 6, 6, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(...m.color);
    doc.text(m.value, x + 12, y + 24);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...TEXT_SECONDARY);
    doc.text(m.label, x + 12, y + 38);
  });
  y += 58;

  // 2. Original Client Request
  addSectionTitle('2. Original Client Request (Verbatim)');
  addParagraph(analysis.originalRequest, { color: TEXT_PRIMARY, size: 9.5, indent: 6 });

  // 3. Confirmed Requirements
  addSectionTitle(`3. Confirmed Requirements (${confirmed.length})`);
  if (confirmed.length === 0) {
    addParagraph('No confirmed requirements yet.', { color: TEXT_SECONDARY });
  } else {
    for (const req of confirmed) {
      ensureSpace(44);
      addParagraph(`• ${req.title}`, { bold: true, color: CONFIRMED });
      addParagraph(req.description, { size: 9.5, indent: 10 });
      if (req.sourceEvidence) {
        addParagraph(`Evidence: "${req.sourceEvidence}"`, { size: 9, color: VIOLET, indent: 10 });
      }
      y += 4;
    }
  }

  // 4. Unclear Requirements
  addSectionTitle(`4. Unclear Requirements (${unclear.length})`);
  if (unclear.length === 0) {
    addParagraph('No unclear requirements.', { color: TEXT_SECONDARY });
  } else {
    for (const req of unclear) {
      ensureSpace(44);
      addParagraph(`• ${req.title}`, { bold: true, color: UNCLEAR });
      addParagraph(req.classificationReason || req.verificationReason || req.description, { size: 9.5, indent: 10 });
      if (req.sourceEvidence) {
        addParagraph(`Evidence: "${req.sourceEvidence}"`, { size: 9, color: VIOLET, indent: 10 });
      }
      y += 4;
    }
  }

  // 5. Missing Decisions
  addSectionTitle(`5. Missing Project Decisions (${missing.length})`);
  if (missing.length === 0) {
    addParagraph('No missing decisions recorded.', { color: TEXT_SECONDARY });
  } else {
    for (const req of missing) {
      ensureSpace(34);
      addParagraph(`• ${req.title}`, { bold: true, color: MISSING });
      addParagraph(req.classificationReason || req.description, { size: 9.5, indent: 10, color: TEXT_SECONDARY });
      y += 3;
    }
  }

  // 6. Evidence Verification Summary
  const verifiedCount = analysis.requirements.filter((r) => r.verificationStatus === 'Verified').length;
  const reviewCount = analysis.requirements.filter((r) => r.verificationStatus === 'Needs Review').length;
  const unsupportedCount = analysis.requirements.filter((r) => r.verificationStatus === 'Unsupported').length;
  const contradictoryCount = analysis.requirements.filter((r) => r.verificationStatus === 'Contradictory').length;

  addSectionTitle('6. Evidence Verification Summary');
  addParagraph(
    `Verified: ${verifiedCount} | Needs Review: ${reviewCount} | Unsupported: ${unsupportedCount} | Contradictory: ${contradictoryCount}`,
    { size: 10 }
  );

  // 7. Project Coverage Summary
  if ((analysis.coverageDecisions ?? []).length > 0) {
    const cov = analysis.coverageDecisions;
    addSectionTitle(`7. Project Coverage (${analysis.coverageChecklistUsed || 'Checklist'})`);
    const covAddressed = cov.filter((d) => d.coverageStatus === 'Addressed').length;
    const covMissing = cov.filter((d) => d.coverageStatus === 'Missing').length;
    const covReview = cov.filter((d) => d.coverageStatus === 'Needs Review').length;
    addParagraph(`Evaluated: ${cov.length} | Addressed: ${covAddressed} | Missing: ${covMissing} | Needs Review: ${covReview}`);
    y += 4;
    for (const dec of cov) {
      ensureSpace(26);
      const col = dec.coverageStatus === 'Addressed' ? CONFIRMED : dec.coverageStatus === 'Missing' ? MISSING : UNCLEAR;
      addParagraph(`• [${dec.coverageStatus} | ${dec.priority}] ${dec.decisionTitle}`, { bold: true, size: 9.5, color: col });
      addParagraph(dec.reason, { size: 9, indent: 10, color: TEXT_SECONDARY });
    }
  }

  // 8. Prioritized Clarification Questions
  if ((analysis.clarificationQuestions ?? []).length > 0) {
    addSectionTitle(`8. Clarification Questions (${analysis.clarificationQuestions.length})`);
    for (const q of analysis.clarificationQuestions) {
      ensureSpace(30);
      addParagraph(`[${q.priority} | ${q.status}] ${q.question}`, { bold: true, size: 9.5 });
      if (q.reason) {
        addParagraph(`Why ask: ${q.reason}`, { size: 9, indent: 10, color: TEXT_SECONDARY });
      }
      y += 2;
    }
  }

  // 9. Generated Project Brief
  if (analysis.briefSections) {
    const bs = analysis.briefSections;
    addSectionTitle(`9. Project Brief (v${analysis.briefVersion} — ${analysis.briefStatus})`);
    addParagraph(`Summary: ${bs.projectOverview.summary}`, { size: 9.5 });
    addParagraph(`Objective: ${bs.projectOverview.objective}`, { size: 9.5 });
    addParagraph(`Client Responsibilities: ${bs.responsibilities.client}`, { size: 9.5 });
    addParagraph(`Developer Responsibilities: ${bs.responsibilities.developer}`, { size: 9.5 });
    addParagraph(`Technical Constraints: ${bs.constraintsAndDependencies.technical}`, { size: 9.5 });
    addParagraph(`Timeline Constraints: ${bs.constraintsAndDependencies.timeline}`, { size: 9.5 });
    addParagraph(`Acceptance Criteria: ${bs.acceptanceCriteria}`, { size: 9.5 });
    if (bs.scopeNotes.tentativeFeatures.length > 0) {
      addParagraph(`Tentative Features: ${bs.scopeNotes.tentativeFeatures.join(' | ')}`, { size: 9, color: UNCLEAR });
    }
    if (bs.scopeNotes.contradictions.length > 0) {
      addParagraph(`Contradictions: ${bs.scopeNotes.contradictions.join(' | ')}`, { size: 9, color: MISSING });
    }
    addParagraph(`Assumptions Requiring Review: ${bs.scopeNotes.assumptionsForReview}`, { size: 9, color: TEXT_SECONDARY });
  }

  // Add page numbers & footer to every page
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...TEXT_SECONDARY);
    doc.text(
      `BriefReady — Verified Scope Intelligence (VSI)`,
      marginX,
      pageHeight - 28
    );
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - marginX - 56, pageHeight - 28);
  }

  const safeName = (project?.name ?? 'briefready-report')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  doc.save(`${safeName || 'briefready-report'}.pdf`);
}
