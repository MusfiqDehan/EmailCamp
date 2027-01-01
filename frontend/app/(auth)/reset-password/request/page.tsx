'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { requestPasswordReset } from '@/features/auth/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { toast } from 'sonner';
import Link from 'next/link';
import { ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react';
import { AuthShell } from '@/components/auth/auth-shell';

const resetRequestSchema = z.object({
  email: z.string().email('Enter a valid email address'),
});

type ResetRequestFormValues = z.infer<typeof resetRequestSchema>;

export default function ResetPasswordRequestPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetRequestFormValues>({
    resolver: zodResolver(resetRequestSchema),
  });

  const onSubmit = async (data: ResetRequestFormValues) => {
    setIsLoading(true);
    try {
      await requestPasswordReset(data);
      setIsSuccess(true);
      toast.success('If an account exists for that email, a reset link has been sent.');
    } catch (error: unknown) {
      console.error(error);
      toast.error('Could not send the reset link right now. Try again in a moment.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell maxWidth="md">
      <Card className="overflow-hidden rounded-xl shadow-md">
        <div className="airmail-stripe w-full" aria-hidden="true" />
        <CardHeader className="space-y-1.5 p-6 pb-4 sm:p-8 sm:pb-4">
          <CardTitle className="text-2xl font-bold sm:text-3xl">Reset your password</CardTitle>
          <CardDescription className="text-base">
            {isSuccess
              ? 'Check your email inbox for your reset link.'
              : 'Enter the email address you use to sign in and we will send a reset link.'}
          </CardDescription>
        </CardHeader>

        <CardContent className="px-6 pb-6 sm:px-8 sm:pb-8">
            {isSuccess ? (
              <div className="flex items-start gap-3 rounded-lg border border-success/30 bg-success/10 p-4 text-foreground">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-hidden="true" />
                <div className="space-y-1 text-base">
                  <p>
                    If an account exists for that address, a reset link is on its way.
                  </p>
                  <p className="text-sm text-muted-foreground">
                    If you do not see the email within a few minutes, check your spam folder.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
                <div className="space-y-2">
                  <Label htmlFor="email">Email address</Label>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="name@example.com"
                    disabled={isLoading}
                    className="h-12"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'reset-request-email-error' : undefined}
                    {...register('email')}
                  />
                  {errors.email && (
                    <p
                      id="reset-request-email-error"
                      className="text-sm font-medium text-destructive"
                    >
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                      <span>Sending link…</span>
                    </>
                  ) : (
                    <span>Send reset link</span>
                  )}
                </Button>
              </form>
            )}
          </CardContent>

          <CardFooter className="justify-center border-t border-border bg-muted/30 px-6 py-5 sm:px-8">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 text-base font-semibold text-primary underline underline-offset-4 hover:text-primary/80"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to sign in</span>
            </Link>
          </CardFooter>
      </Card>
    </AuthShell>
  );
}
