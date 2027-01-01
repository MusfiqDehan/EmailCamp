'use client';

import dynamic from 'next/dynamic';
import { Sidebar } from '@/components/dashboard/sidebar';
import { Header } from '@/components/dashboard/header';
import { MobileBottomNav } from '@/components/dashboard/mobile-bottom-nav';

const AssistantPanel = dynamic(
  () => import('@/components/dashboard/AssistantPanel').then((m) => m.AssistantPanel),
  { ssr: false }
);
import { SkipLink } from '@/components/skip-link';
import { LoadingState } from '@/components/ui/loading-state';
import { BrandLogo } from '@/components/brand-logo';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-6">
        <BrandLogo size={44} wordmarkClassName="text-xl" priority />
        <LoadingState label="Opening your workspace…" className="min-h-0 py-2" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <SkipLink />
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header />

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 overflow-y-auto pb-[calc(5rem+env(safe-area-inset-bottom,0px))] lg:pb-8"
        >
          <div className="w-full min-w-0 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-7 xl:px-10">
            {children}
          </div>
        </main>

        <AssistantPanel />
        <MobileBottomNav />
      </div>
    </div>
  );
}
