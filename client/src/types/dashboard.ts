export type RequirementClassification = 'confirmed' | 'unclear' | 'missing';

export type ProjectAnalysisStatus = 'draft' | 'in_progress' | 'analyzed' | 'completed';

export interface DashboardProjectSummary {
  id: string;
  name: string;
  category: string;
  updatedAt: string;
  status: ProjectAnalysisStatus;
}

export interface DashboardMetricsSummary {
  totalProjects: number;
  analyzedBriefs: number;
  questionsGenerated: number;
  verificationStatus: 'no_data' | 'pending' | 'verified';
}

export interface RequirementDistribution {
  confirmed: number;
  unclear: number;
  missing: number;
}

export interface DashboardDataState {
  metrics: DashboardMetricsSummary;
  recentProjects: DashboardProjectSummary[];
  distribution: RequirementDistribution;
  hasProjectData: boolean;
}
