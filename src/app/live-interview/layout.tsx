import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AI Live Mock Interview · Ascend AI',
  description: 'Real-time AI-powered interview simulation with voice and avatar interviewer',
};

export default function LiveInterviewLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ background: 'var(--color-bg)', minHeight: '100vh' }}>
      {children}
    </div>
  );
}
