import { Layers } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { EmptyState, PrimaryButton, SectionHeader } from '@/components/ui';

interface SectionPlaceholderPageProps {
  title: string;
  description: string;
}

export function SectionPlaceholderPage({ title, description }: SectionPlaceholderPageProps) {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <SectionHeader as="h1" title={title} description={description} />

      <div className="br-card p-6">
        <EmptyState
          icon={<Layers className="h-6 w-6" aria-hidden="true" />}
          title="Scheduled for an upcoming stage"
          description="This route is registered inside the BriefReady application shell so navigation, layout, and design system styling stay consistent."
          action={
            <PrimaryButton size="sm" onClick={() => navigate('/')}>
              Return to Dashboard
            </PrimaryButton>
          }
        />
      </div>
    </div>
  );
}
