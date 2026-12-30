import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/layouts/AppLayout';
import { DashboardPage } from '@/pages/DashboardPage';
import { SectionPlaceholderPage } from '@/pages/SectionPlaceholderPage';

export function App() {
  return (
    <BrowserRouter>
      <AppLayout>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route
            path="/analysis/new"
            element={
              <SectionPlaceholderPage
                title="New Analysis"
                description="Submit vague client requests for Evidence-First Requirement Verification."
              />
            }
          />
          <Route
            path="/projects"
            element={
              <SectionPlaceholderPage
                title="My Projects"
                description="Manage analyzed projects, briefs, and verification history."
              />
            }
          />
          <Route
            path="/reports"
            element={
              <SectionPlaceholderPage
                title="Verification Reports"
                description="Inspect Confirmed, Unclear, and Missing requirements backed by evidence."
              />
            }
          />
          <Route
            path="/questions"
            element={
              <SectionPlaceholderPage
                title="Clarification Questions"
                description="Review prioritized questions generated from ambiguous or missing requirements."
              />
            }
          />
          <Route
            path="/settings"
            element={
              <SectionPlaceholderPage
                title="Settings"
                description="Configure account, workspace, and application preferences."
              />
            }
          />
          <Route
            path="/help"
            element={
              <SectionPlaceholderPage
                title="Help & Guide"
                description="Reference guide for BriefReady — Verified Scope Intelligence (VSI)."
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  );
}

export default App;
