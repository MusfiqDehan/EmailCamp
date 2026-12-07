'use client';

import { useState, useEffect, Suspense } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter, useSearchParams } from 'next/navigation';
import { resetPassword } from '@/services/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingState } from '@/components/ui/loading-state';
import { toast } from 'sonner';
import Link from 'next/link';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { TextSizeControl } from '@/components/ui/text-size-control';
import { BrandLogo } from '@/components/brand-logo';

const resetPasswordSchema = z
  .object({
    password: z.string().min(8, 'Password must be at least 8 characters'),
    password_confirm: z.string().min(1, 'Confirm your new password'),
  })
  .refine((data) => data.password === data.password_confirm, {
    message: 'The two passwords do not match',
    path: ['password_confirm'],
  });

type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const tokenParam = searchParams.get('token');
    if (!tokenParam) {
      toast.error('This password reset link is missing its code. Request a new link.');
      router.push('/login');
    } else {
      setToken(tokenParam);
    }
  }, [searchParams, router]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
  });

  const onSubmit = async (data: ResetPasswordFormValues) => {
    if (!token) {
      toast.error('Invalid reset link. Request a new password reset email.');
      return;
    }

    setIsLoading(true);
    try {
      await resetPassword({
        token,
        new_password: data.password,
      });
      toast.success('Your password has been reset. You can sign in now.');
      router.push('/login');
    } catch (error: unknown) {
      console.error(error);
      toast.error('Could not reset your password. The link may have expired.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!token) {
    return null;
  }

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

        <Card className="w-full max-w-md overflow-hidden">
          <div className="airmail-stripe w-full" aria-hidden="true" />
          <CardHeader className="space-y-1.5">
            <CardTitle className="text-2xl font-bold">Choose a new password</CardTitle>
            <CardDescription className="text-base">
              Enter a new password of at least 8 characters.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
              <div className="space-y-2">
                <Label htmlFor="password">New password</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    disabled={isLoading}
                    className="h-12 flex-1"
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? 'reset-password-error' : undefined}
                    {...register('password')}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-pressed={showPassword}
                    className="h-12 shrink-0 px-3.5"
                  >
                    {showPassword ? (
                      <>
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                        <span>Hide</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-4 w-4" aria-hidden="true" />
                        <span>Show</span>
                      </>
                    )}
                  </Button>
                </div>
                {errors.password && (
                  <p id="reset-password-error" className="text-sm font-medium text-destructive">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password_confirm">Confirm new password</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="password_confirm"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Re-enter your new password"
                    disabled={isLoading}
                    className="h-12 flex-1"
                    aria-invalid={Boolean(errors.password_confirm)}
                    aria-describedby={
                      errors.password_confirm ? 'reset-password-confirm-error' : undefined
                    }
                    {...register('password_confirm')}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowConfirmPassword((v) => !v)}
                    aria-pressed={showConfirmPassword}
                    className="h-12 shrink-0 px-3.5"
                  >
                    {showConfirmPassword ? (
                      <>
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                        <span>Hide</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-4 w-4" aria-hidden="true" />
                        <span>Show</span>
                      </>
                    )}
                  </Button>
                </div>
                {errors.password_confirm && (
                  <p
                    id="reset-password-confirm-error"
                    className="text-sm font-medium text-destructive"
                  >
                    {errors.password_confirm.message}
                  </p>
                )}
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                    <span>Saving password…</span>
                  </>
                ) : (
                  <span>Save new password</span>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background">
          <LoadingState label="Loading password reset…" />
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
