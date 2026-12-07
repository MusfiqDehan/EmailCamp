'use client';

import { useCallback, useEffect, useMemo, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { BrandLogo } from '@/components/brand-logo';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { LoadingState } from '@/components/ui/loading-state';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { TextSizeControl } from '@/components/ui/text-size-control';
import { CheckCircle2, Loader2, ShieldCheck, AlertCircle } from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8001/api/v1';

type PageState = 'loading' | 'confirm' | 'done' | 'already' | 'error';

interface UnsubscribeInfo {
  email: string;
  first_name?: string;
  status: string;
  already_unsubscribed?: boolean;
  organization_name?: string;
  message?: string;
  error?: string;
}

function UnsubscribeContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';

  const [state, setState] = useState<PageState>('loading');
  const [info, setInfo] = useState<UnsubscribeInfo | null>(null);
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const greeting = useMemo(() => {
    if (info?.first_name) return `Hi ${info.first_name},`;
    return 'Hello,';
  }, [info?.first_name]);

  const load = useCallback(async () => {
    if (!token) {
      setState('error');
      setErrorMessage(
        'This unsubscribe link is missing its code. Open the full unsubscribe link from your email.'
      );
      return;
    }
    setState('loading');
    try {
      const res = await fetch(
        `${API_BASE}/campaigns/unsubscribe/?token=${encodeURIComponent(token)}`,
        {
          method: 'GET',
          headers: { Accept: 'application/json' },
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setState('error');
        setErrorMessage(
          data.error || data.message || 'This unsubscribe link is invalid or has expired.'
        );
        return;
      }
      setInfo(data);
      if (data.already_unsubscribed || data.status === 'UNSUBSCRIBED') {
        setState('already');
      } else {
        setState('confirm');
      }
    } catch {
      setState('error');
      setErrorMessage(
        'We could not reach the unsubscribe service. Wait a moment and refresh this page.'
      );
    }
  }, [token]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleConfirm = async () => {
    if (!token) return;
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/campaigns/unsubscribe/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ token, reason: reason.trim() || undefined }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(
          data.error || data.message || 'Could not update your preference. Try again.'
        );
        setState('error');
        return;
      }
      setInfo((prev) => ({
        ...(prev || { email: data.email, status: 'UNSUBSCRIBED' }),
        email: data.email,
        organization_name: data.organization_name || prev?.organization_name,
        already_unsubscribed: data.already_unsubscribed,
      }));
      setState(data.already_unsubscribed ? 'already' : 'done');
    } catch {
      setErrorMessage('Could not reach the server to save your choice. Try again.');
      setState('error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="flex items-center justify-between gap-3 border-b border-border bg-card px-4 py-3 sm:px-6">
        <BrandLogo size={32} wordmarkClassName="text-lg" />
        <div className="flex items-center gap-2">
          <TextSizeControl />
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-4 py-10">
        <Card className="overflow-hidden">
          <div className="airmail-stripe w-full" aria-hidden="true" />
          <CardContent className="p-6 sm:p-8">
            {state === 'loading' && <LoadingState label="Checking your email preference…" />}

            {state === 'confirm' && info && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <p className="text-base text-muted-foreground">{greeting}</p>
                  <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                    Unsubscribe from {info.organization_name || 'EmailCampaign'}
                  </h1>
                  <p className="text-base leading-relaxed text-muted-foreground">
                    You are about to remove{' '}
                    <span className="break-all font-semibold text-foreground">{info.email}</span>{' '}
                    from future campaign emails.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="reason">Reason for leaving (optional)</Label>
                  <Textarea
                    id="reason"
                    rows={3}
                    placeholder="Too many emails, no longer relevant, etc."
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                  />
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <Button
                    onClick={handleConfirm}
                    disabled={submitting}
                    size="lg"
                    className="flex-1"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Updating…</span>
                      </>
                    ) : (
                      <span>Confirm unsubscribe</span>
                    )}
                  </Button>
                  <Button asChild variant="outline" size="lg" className="flex-1">
                    <Link href="/">Keep me subscribed</Link>
                  </Button>
                </div>

                <p className="flex items-start gap-2 text-sm text-muted-foreground">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    We will stop sending campaign emails to this address. Essential account messages
                    (such as password resets) may still be delivered when needed.
                  </span>
                </p>
              </div>
            )}

            {(state === 'done' || state === 'already') && info && (
              <div className="space-y-5">
                <div className="flex items-start gap-3 rounded-lg border border-success/30 bg-success/10 p-4">
                  <CheckCircle2
                    className="mt-0.5 h-6 w-6 shrink-0 text-success"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <h1 className="text-xl font-bold text-foreground">
                      {state === 'already' ? 'Already unsubscribed' : 'You are unsubscribed'}
                    </h1>
                    <p className="text-base text-foreground/90">
                      <span className="break-all font-semibold">{info.email}</span> will no longer
                      receive campaign emails
                      {info.organization_name ? ` from ${info.organization_name}` : ''}.
                    </p>
                  </div>
                </div>
                <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
                  <Link href="/">Return to home</Link>
                </Button>
              </div>
            )}

            {state === 'error' && (
              <div className="space-y-5">
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/10 p-4"
                >
                  <AlertCircle
                    className="mt-0.5 h-6 w-6 shrink-0 text-destructive"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <h1 className="text-xl font-bold text-foreground">Link unavailable</h1>
                    <p className="text-base text-foreground/90">{errorMessage}</p>
                  </div>
                </div>
                <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
                  <Link href="/">Return to home</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      <footer className="py-6 text-center text-sm text-muted-foreground">
        Email preferences · EmailCampaign
      </footer>
    </div>
  );
}

export default function UnsubscribePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
          <LoadingState label="Checking your email preference…" />
        </div>
      }
    >
      <UnsubscribeContent />
    </Suspense>
  );
}
