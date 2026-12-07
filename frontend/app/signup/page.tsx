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
import { toast } from 'sonner';
import Link from 'next/link';
import { Checkbox } from '@/components/ui/checkbox';
import type { AxiosError } from 'axios';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { TextSizeControl } from '@/components/ui/text-size-control';
import { BrandLogo } from '@/components/brand-logo';

const signupSchema = z
  .object({
    first_name: z.string().min(1, 'Enter your first name'),
    last_name: z.string().min(1, 'Enter your last name'),
    username: z.string().min(3, 'Username must be at least 3 characters'),
    email: z.string().email('Enter a valid email address'),
    organization_name: z.string().min(1, 'Enter your organization name'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
    terms_accepted: z.boolean().refine((val) => val === true, 'You must accept the terms to continue'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'The two passwords do not match',
    path: ['confirmPassword'],
  });

type SignupFormValues = z.infer<typeof signupSchema>;

export default function SignupPage() {
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      terms_accepted: false,
    },
  });

  const onSubmit = async (data: SignupFormValues) => {
    setIsLoading(true);
    try {
      const payload = {
        username: data.username,
        email: data.email,
        password: data.password,
        first_name: data.first_name,
        last_name: data.last_name,
        organization_name: data.organization_name,
        terms_accepted: data.terms_accepted,
      };

      const response = await api.post('/auth/signup/', payload);

      if (response.data.data?.access) {
        const { access, refresh, user, organization } = response.data.data;
        login(access, refresh, {
          ...user,
          organization: organization ?? user.organization,
        });
        toast.success('Account created');
      } else {
        toast.success('Account created. Check your email inbox to verify your address.');
        window.location.href = '/login';
      }
    } catch (error: unknown) {
      console.error(error);
      const axiosError = error as AxiosError<Record<string, unknown> & { detail?: string }>;
      toast.error(
        axiosError.response?.data?.detail ||
          'Could not create your account. Review the form fields and try again.'
      );
      const dataObj = axiosError.response?.data;
      if (dataObj) {
        Object.keys(dataObj).forEach((key) => {
          if (key !== 'detail') {
            toast.error(`${key}: ${String(dataObj[key])}`);
          }
        });
      }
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

        <Card className="w-full max-w-lg overflow-hidden">
          <div className="airmail-stripe w-full" aria-hidden="true" />
          <CardHeader className="space-y-1.5">
            <CardTitle className="text-2xl font-bold">Create your account</CardTitle>
            <CardDescription className="text-base">
              Set up a free workspace for your organization.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="first_name">First name</Label>
                  <Input
                    id="first_name"
                    autoComplete="given-name"
                    placeholder="Jane"
                    className="h-12"
                    aria-invalid={Boolean(errors.first_name)}
                    aria-describedby={errors.first_name ? 'signup-first-name-error' : undefined}
                    {...register('first_name')}
                  />
                  {errors.first_name && (
                    <p id="signup-first-name-error" className="text-sm font-medium text-destructive">
                      {errors.first_name.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="last_name">Last name</Label>
                  <Input
                    id="last_name"
                    autoComplete="family-name"
                    placeholder="Doe"
                    className="h-12"
                    aria-invalid={Boolean(errors.last_name)}
                    aria-describedby={errors.last_name ? 'signup-last-name-error' : undefined}
                    {...register('last_name')}
                  />
                  {errors.last_name && (
                    <p id="signup-last-name-error" className="text-sm font-medium text-destructive">
                      {errors.last_name.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="organization_name">Organization name</Label>
                <Input
                  id="organization_name"
                  autoComplete="organization"
                  placeholder="Community Library"
                  className="h-12"
                  aria-invalid={Boolean(errors.organization_name)}
                  aria-describedby={errors.organization_name ? 'signup-org-error' : undefined}
                  {...register('organization_name')}
                />
                {errors.organization_name && (
                  <p id="signup-org-error" className="text-sm font-medium text-destructive">
                    {errors.organization_name.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  autoComplete="username"
                  placeholder="janedoe"
                  className="h-12"
                  aria-invalid={Boolean(errors.username)}
                  aria-describedby={errors.username ? 'signup-username-error' : undefined}
                  {...register('username')}
                />
                {errors.username && (
                  <p id="signup-username-error" className="text-sm font-medium text-destructive">
                    {errors.username.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="jane@example.org"
                  className="h-12"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'signup-email-error' : undefined}
                  {...register('email')}
                />
                {errors.email && (
                  <p id="signup-email-error" className="text-sm font-medium text-destructive">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password (at least 8 characters)</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    className="h-12 flex-1"
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? 'signup-password-error' : undefined}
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
                  <p id="signup-password-error" className="text-sm font-medium text-destructive">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm password</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    className="h-12 flex-1"
                    aria-invalid={Boolean(errors.confirmPassword)}
                    aria-describedby={
                      errors.confirmPassword ? 'signup-confirm-password-error' : undefined
                    }
                    {...register('confirmPassword')}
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
                {errors.confirmPassword && (
                  <p
                    id="signup-confirm-password-error"
                    className="text-sm font-medium text-destructive"
                  >
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="terms"
                  className="flex cursor-pointer items-start gap-3 rounded-lg border border-border bg-muted/40 p-4"
                >
                  <Checkbox
                    id="terms"
                    checked={watch('terms_accepted')}
                    onCheckedChange={(checked) => setValue('terms_accepted', checked === true)}
                    className="mt-1"
                  />
                  <span className="space-y-1">
                    <span className="block text-base font-semibold text-foreground">
                      I accept the terms and privacy policy
                    </span>
                    <span className="block text-sm text-muted-foreground">
                      You agree to send emails only to people who have given permission to hear from your organization.
                    </span>
                  </span>
                </label>
                {errors.terms_accepted && (
                  <p className="text-sm font-medium text-destructive">
                    {errors.terms_accepted.message}
                  </p>
                )}
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                    <span>Creating account…</span>
                  </>
                ) : (
                  <span>Create account</span>
                )}
              </Button>
            </form>
          </CardContent>

          <CardFooter className="justify-center border-t border-border bg-muted/30 py-4">
            <p className="text-base text-muted-foreground">
              Already have an account?{' '}
              <Link
                href="/login"
                className="font-semibold text-primary underline underline-offset-4 hover:text-primary/80"
              >
                Sign in
              </Link>
            </p>
          </CardFooter>
        </Card>
      </main>
    </div>
  );
}
