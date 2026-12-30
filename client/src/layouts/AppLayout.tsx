import { useState, type ReactNode } from 'react';
import { MainContent } from './MainContent';
import { PageContainer } from './PageContainer';
import { Sidebar } from './Sidebar';
import { TopNavbar } from './TopNavbar';

export interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen w-full overflow-x-hidden bg-surface-base text-text-primary">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopNavbar onOpenSidebar={() => setSidebarOpen(true)} />
        <MainContent>
          <PageContainer>{children}</PageContainer>
        </MainContent>
      </div>
    </div>
  );
}
