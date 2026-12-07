'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/config/axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LoadingState } from '@/components/ui/loading-state';
import { BrandLogo } from '@/components/brand-logo';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { TextSizeControl } from '@/components/ui/text-size-control';
import { CheckCircle2, XCircle } from 'lucide-react';
import type { AxiosError } from 'axios';

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const router = useRouter();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Checking your verification link…');

  useEffect(() => {
    const verify = async () => {
      if (!token) {
        setStatus('error');
        setMessage('This verification link is missing its code. Open the full link from your email.');
        return;
      }

      try {
        await api.get(`/auth/verify-email/?token=${token}`);
        setStatus('success');
        setMessage('Your email address is verified. You can sign in now.');
      } catch (error: unknown) {
        setStatus('error');
        const axiosError = error as AxiosError<{ detail?: string }>;
        setMessage(
          axiosError.response?.data?.detail ||
            'Could not verify your email address. The link may have expired.'
        );
      }
    };

    void verify();
  }, [token]);

  return (
    <Card className="w-full max-w-md overflow-hidden">
      <div className="airmail-stripe w-full" aria-hidden="true" />
      <CardHeader className="space-y-1.5">
        <CardTitle className="text-2xl font-bold">Email verification</CardTitle>
        <CardDescription className="text-base">
          {status === 'loading' && 'Please wait while we verify your email address.'}
          {status === 'success' && 'Verification complete.'}
          {status === 'error' && 'We could not complete verification.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {status === 'loading' && <LoadingState label="Verifying your email…" />}
        {status === 'success' && (
          <div className="space-y-5">
            <div className="flex items-start gap-3 rounded-lg border border-success/30 bg-success/10 p-4 text-foreground">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-hidden="true" />
              <p className="text-base">{message}</p>
            </div>
            <Button size="lg" className="w-full" onClick={() => router.push('/login')}>
              Go to sign in
            </Button>
          </div>
        )}
        {status === 'error' && (
          <div className="space-y-5">
            <div
              role="alert"
              className="flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-foreground"
            >
              <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" aria-hidden="true" />
              <p className="text-base">{message}</p>
            </div>
            <Button
              variant="outline"
              size="lg"
              className="w-full"
              onClick={() => router.push('/login')}
            >
              Back to sign in
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="flex items-center justify-end gap-2 px-4 py-3 sm:px-6">
        <TextSizeControl />
        <ThemeToggle />
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-8">
        <Link href="/" className="mb-8 inline-flex items-center">
          <BrandLogo size={40} wordmarkClassName="text-2xl" priority />
        </Link>
        <Suspense fallback={<LoadingState label="Verifying your email…" />}>
          <VerifyEmailContent />
        </Suspense>
      </main>
    </div>
  );
}
