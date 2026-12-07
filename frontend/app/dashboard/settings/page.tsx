'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth, useOrgAdmin } from '@/contexts/AuthContext';
import { changePassword, reauthenticate } from '@/services/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import {
  accountSettingsItems,
  orgAdminItems,
  sendingSettingsItems,
  type NavItem,
} from '@/components/dashboard/nav-config';
import { toast } from 'sonner';
import { ChevronRight, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

const changePasswordSchema = z
  .object({
    old_password: z.string().min(1, 'Enter your current password'),
    password: z.string().min(8, 'Your new password must be at least 8 characters'),
    password_confirm: z.string().min(1, 'Confirm your new password'),
  })
  .refine((data) => data.old_password !== data.password, {
    message: 'Your new password must be different from your current password',
    path: ['password'],
  })
  .refine((data) => data.password === data.password_confirm, {
    message: 'The two new passwords do not match',
    path: ['password_confirm'],
  });

type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;

function SettingsLinkGroup({
  title,
  items,
}: {
  title: string;
  items: NavItem[];
}) {
  return (
    <section className="space-y-3" aria-labelledby={`settings-group-${title.toLowerCase().replace(/\s+/g, '-')}`}>
      <h2
        id={`settings-group-${title.toLowerCase().replace(/\s+/g, '-')}`}
        className="text-xl font-semibold text-foreground"
      >
        {title}
      </h2>
      <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="flex min-h-14 items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-muted/50 focus-visible:outline-[3px] focus-visible:outline-offset-[-3px] focus-visible:outline-ring"
            >
              <div className="flex min-w-0 items-start gap-3">
                <item.icon className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-base font-semibold text-foreground">{item.title}</p>
                  {item.description && (
                    <p className="mt-0.5 text-sm text-muted-foreground">{item.description}</p>
                  )}
                </div>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function SettingsPage() {
  const router = useRouter();
  const { user, login } = useAuth();
  const isOrgAdmin = useOrgAdmin();
  const [isLoading, setIsLoading] = useState(false);
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
  });

  const onSubmit = async (data: ChangePasswordFormValues) => {
    if (!user?.email) {
      toast.error('We could not verify your account email. Sign in again and retry.');
      return;
    }

    setIsLoading(true);
    try {
      await changePassword({
        old_password: data.old_password,
        new_password: data.password,
      });

      const authResponse = await reauthenticate(user.email, data.password);
      login(authResponse.access, authResponse.refresh, authResponse.user);

      toast.success('Your password has been updated.');
      reset();
      router.push('/dashboard');
    } catch (error: unknown) {
      console.error(error);
      toast.error('Could not change your password. Check your current password and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Settings"
        description="Sending setup, your account and your team"
      />

      <div className="space-y-8">
        <SettingsLinkGroup title="Sending setup" items={sendingSettingsItems} />
        <SettingsLinkGroup title="Your account" items={accountSettingsItems} />
        {isOrgAdmin && <SettingsLinkGroup title="Team" items={orgAdminItems} />}
      </div>

      <section id="password" className="max-w-2xl scroll-mt-20">
        <Card>
          <CardHeader>
            <CardTitle>Change password</CardTitle>
            <CardDescription>
              Use at least 8 characters. After changing it, you will stay signed in on this device.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="old_password">Current password</Label>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <Input
                    id="old_password"
                    type={showOldPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter your current password"
                    aria-invalid={Boolean(errors.old_password)}
                    aria-describedby={errors.old_password ? 'old_password_error' : undefined}
                    {...register('old_password')}
                    disabled={isLoading}
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowOldPassword((v) => !v)}
                    aria-pressed={showOldPassword}
                    className="shrink-0"
                  >
                    {showOldPassword ? (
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
                {errors.old_password && (
                  <p id="old_password_error" className="text-sm font-medium text-destructive">
                    {errors.old_password.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">New password</Label>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <Input
                    id="password"
                    type={showNewPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? 'password_error' : undefined}
                    {...register('password')}
                    disabled={isLoading}
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowNewPassword((v) => !v)}
                    aria-pressed={showNewPassword}
                    className="shrink-0"
                  >
                    {showNewPassword ? (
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
                  <p id="password_error" className="text-sm font-medium text-destructive">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password_confirm">Confirm new password</Label>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <Input
                    id="password_confirm"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Re-enter your new password"
                    aria-invalid={Boolean(errors.password_confirm)}
                    aria-describedby={errors.password_confirm ? 'password_confirm_error' : undefined}
                    {...register('password_confirm')}
                    disabled={isLoading}
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowConfirmPassword((v) => !v)}
                    aria-pressed={showConfirmPassword}
                    className="shrink-0"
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
                  <p id="password_confirm_error" className="text-sm font-medium text-destructive">
                    {errors.password_confirm.message}
                  </p>
                )}
              </div>

              <Button type="submit" disabled={isLoading} className="w-full sm:w-auto">
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Saving password…</span>
                  </>
                ) : (
                  'Save new password'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
