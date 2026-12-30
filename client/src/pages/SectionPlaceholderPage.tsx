import { Layers } from 'lucide-react';
import { Link } from 'react-router-dom';

interface SectionPlaceholderPageProps {
  title: string;
  description: string;
}

export function SectionPlaceholderPage({ title, description }: SectionPlaceholderPageProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-navy-900">{title}</h1>
        <p className="mt-1 text-sm text-slate-600">{description}</p>
      </div>

      <div className="br-card flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
          <Layers className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-base font-bold text-navy-900">Scheduled for an upcoming stage</h2>
        <p className="mt-1.5 max-w-md text-sm text-slate-500">
          This route is registered inside the BriefReady architecture so navigation and layout stay
          consistent while future prompts build out full functionality.
        </p>
        <Link
          to="/"
          className="mt-5 inline-flex items-center rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-700"
        >
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}
