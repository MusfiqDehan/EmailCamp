'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Shield } from 'lucide-react';
import { usePlatformAdmin } from '@/contexts/AuthContext';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const isPlatformAdmin = usePlatformAdmin();

  useEffect(() => {
    if (!isPlatformAdmin) {
      router.push('/dashboard');
    }
  }, [isPlatformAdmin, router]);

  if (!isPlatformAdmin) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <div className="max-w-md rounded-lg border border-border bg-card p-8 text-center">
          <Shield
            className="mx-auto mb-4 h-10 w-10 text-muted-foreground"
            aria-hidden="true"
          />
          <h1 className="text-xl font-semibold text-foreground">
            Access denied
          </h1>
          <p className="mt-2 text-base text-muted-foreground">
            You do not have permission to view the admin area.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
