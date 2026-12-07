'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/config/axios';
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
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { toast } from 'sonner';
import Link from 'next/link';
import type { AxiosError } from 'axios';
import { Eye, EyeOff, Loader2, AlertTriangle } from 'lucide-react';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { TextSizeControl } from '@/components/ui/text-size-control';
import { BrandLogo } from '@/components/brand-logo';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

interface OrganizationDeactivatedError {
  organization_deactivated?: boolean;
  message?: string;
  reason?: string;
}

export default function LoginPage() {
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [orgDeactivatedError, setOrgDeactivatedError] =
    useState<OrganizationDeactivatedError | null>(null);
  const [emailNotVerified, setEmailNotVerified] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    setOrgDeactivatedError(null);
    setEmailNotVerified(false);
    try {
      const response = await api.post('/auth/login/', data);
      const { access, refresh, user, organization } = response.data.data;
      login(access, refresh, {
        ...user,
        organization: organization ?? user.organization,
      });
      toast.success('Signed in');
    } catch (error: unknown) {
      console.error(error);
      const axiosError = error as AxiosError<{
        detail?: string;
        message?: string;
        errors?: {
          organization_deactivated?: string[];
          message?: string[];
          reason?: string[];
          non_field_errors?: string[];
        };
      }>;

      const responseErrors = axiosError.response?.data?.errors;

      if (responseErrors?.non_field_errors?.includes('Email not verified')) {
        setEmailNotVerified(true);
        return;
      }

      if (responseErrors?.organization_deactivated) {
        const isDeactivated =
          responseErrors.organization_deactivated[0]?.toLowerCase() === 'true';
        if (isDeactivated) {
          setOrgDeactivatedError({
            organization_deactivated: true,
            message:
              responseErrors.message?.[0] || 'Your organization has been deactivated.',
            reason: responseErrors.reason?.[0] || 'No reason provided',
          });
          return;
        }
      }

      const errorMessage =
        axiosError.response?.data?.message ||
        axiosError.response?.data?.detail ||
        responseErrors?.non_field_errors?.[0] ||
        'Could not sign in. Check your email address and password, then try again.';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="flex items-center justify-end gap-2 px-4 py-3 sm:px-6">
        <TextSizeControl />
        <ThemeToggle />
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-4 py-8">
        <Link
          href="/"
          className="mb-8 inline-flex items-center rounded-md py-1 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <BrandLogo size={40} wordmarkClassName="text-2xl" priority />
        </Link>

        <Card className="w-full max-w-md overflow-hidden">
          <div className="airmail-stripe w-full" aria-hidden="true" />
          <CardHeader className="space-y-1.5">
            <CardTitle className="text-2xl font-bold">Sign in to EmailCampaign</CardTitle>
            <CardDescription className="text-base">
              Enter your email address and password to sign in to your account.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            {emailNotVerified && (
              <Alert variant="destructive">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                <AlertTitle>Email address not verified</AlertTitle>
                <AlertDescription className="mt-1 space-y-1">
                  <p>
                    Check your inbox for the verification link we sent when you created your account.
                  </p>
                  <p className="text-sm">
                    If you do not see it, check your spam or junk folder.
                  </p>
                </AlertDescription>
              </Alert>
            )}

            {orgDeactivatedError && (
              <Alert variant="destructive">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                <AlertTitle>Organization deactivated</AlertTitle>
                <AlertDescription className="mt-1 space-y-1">
                  <p>{orgDeactivatedError.message}</p>
                  {orgDeactivatedError.reason && (
                    <p className="text-sm">
                      <strong>Reason:</strong> {orgDeactivatedError.reason}
                    </p>
                  )}
                  <p className="text-sm">
                    Contact your platform administrator at{' '}
                    <a
                      href="mailto:support@emailcampaign.io"
                      className="font-semibold underline underline-offset-4"
                    >
                      support@emailcampaign.io
                    </a>{' '}
                    for help.
                  </p>
                </AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  className="h-12"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'login-email-error' : undefined}
                  {...register('email')}
                />
                {errors.email && (
                  <p id="login-email-error" className="text-sm font-medium text-destructive">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Label htmlFor="password">Password</Label>
                  <Link
                    href="/reset-password/request"
                    className="text-sm font-semibold text-primary underline underline-offset-4 hover:text-primary/80"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    className="h-12 flex-1"
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? 'login-password-error' : undefined}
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
                  <p id="login-password-error" className="text-sm font-medium text-destructive">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                    <span>Signing in…</span>
                  </>
                ) : (
                  <span>Sign in</span>
                )}
              </Button>
            </form>
          </CardContent>

          <CardFooter className="border-t border-border bg-muted/30 py-4 justify-center">
            <p className="text-base text-muted-foreground text-center">
              New to EmailCampaign?{' '}
              <Link
                href="/signup"
                className="font-semibold text-primary underline underline-offset-4 hover:text-primary/80"
              >
                Create an account
              </Link>
            </p>
          </CardFooter>
        </Card>
      </main>
    </div>
  );
}
