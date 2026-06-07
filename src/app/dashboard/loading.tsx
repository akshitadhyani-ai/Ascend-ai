import { LoadingPage } from '@/components/ui/loader';

export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-background flex">
      <div className="w-[260px] border-r border-border" />
      <div className="flex-1">
        <LoadingPage message="Loading your workspace..." />
      </div>
    </div>
  );
}
