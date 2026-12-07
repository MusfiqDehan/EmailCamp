'use client';

import { useState } from 'react';
import { useForm, type FieldErrors } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import api from '@/config/axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { PageHeader } from '@/components/ui/page-header';
import { toast } from 'sonner';
import type { AxiosError } from 'axios';
import { Loader2 } from 'lucide-react';

const providerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  provider_type: z.enum(['SMTP', 'AWS_SES', 'SENDGRID', 'BREVO']),
  is_default: z.boolean(),
  is_active: z.boolean(),
  auto_health_check: z.boolean(),
  // Config fields
  smtp_server: z.string().optional(),
  smtp_port: z.string().optional(),
  smtp_username: z.string().optional(),
  smtp_password: z.string().optional(),
  from_email: z.string().min(1, 'From email is required').email('Invalid email'),
  use_tls: z.boolean().optional(),
  use_ssl: z.boolean().optional(),

  aws_access_key_id: z.string().optional(),
  aws_secret_access_key: z.string().optional(),
  aws_session_token: z.string().optional(),
  region_name: z.string().optional(),
  configuration_set: z.string().optional(),

  api_key: z.string().optional(), // For SendGrid/Brevo
});

type ProviderFormValues = z.infer<typeof providerSchema>;
type ProviderType = ProviderFormValues['provider_type'];

export default function NewProviderPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [providerType, setProviderType] = useState<ProviderType>('SMTP');

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<ProviderFormValues>({
    resolver: zodResolver(providerSchema),
    defaultValues: {
      provider_type: 'SMTP',
      is_active: true,
      auto_health_check: true,
      use_tls: true,
      use_ssl: false,
      is_default: false,
      name: '',
      from_email: '',
      smtp_server: '',
      smtp_port: '',
      smtp_username: '',
      smtp_password: '',
      aws_access_key_id: '',
      aws_secret_access_key: '',
      aws_session_token: '',
      region_name: '',
      configuration_set: '',
      api_key: '',
    },
  });

  const onSubmit = async (data: ProviderFormValues) => {
    setIsLoading(true);
    try {
      let config: Record<string, unknown> = {};

      if (data.provider_type === 'SMTP') {
        if (!data.smtp_server || !data.smtp_port || !data.smtp_username || !data.smtp_password) {
          toast.error('Please fill all SMTP configuration fields');
          setIsLoading(false);
          return;
        }
        config = {
          smtp_server: data.smtp_server,
          smtp_port: parseInt(data.smtp_port),
          username: data.smtp_username,
          password: data.smtp_password,
          from_email: data.from_email,
          use_tls: data.use_tls,
          use_ssl: data.use_ssl,
        };
      } else if (data.provider_type === 'AWS_SES') {
        if (!data.aws_access_key_id || !data.aws_secret_access_key || !data.region_name) {
          toast.error('Please fill all AWS SES configuration fields');
          setIsLoading(false);
          return;
        }
        config = {
          aws_access_key_id: data.aws_access_key_id,
          aws_secret_access_key: data.aws_secret_access_key,
          aws_session_token: data.aws_session_token || undefined,
          region_name: data.region_name,
          from_email: data.from_email,
          configuration_set: data.configuration_set || undefined,
        };
      } else if (['SENDGRID', 'BREVO'].includes(data.provider_type)) {
        if (!data.api_key) {
          toast.error('Please fill the API key field');
          setIsLoading(false);
          return;
        }
        config = {
          api_key: data.api_key,
          from_email: data.from_email,
        };
      }

      const payload = {
        name: data.name,
        provider_type: data.provider_type,
        is_default: data.is_default,
        is_active: data.is_active,
        auto_health_check: data.auto_health_check,
        config: config,
      };

      await api.post('/campaigns/org/providers/', payload);
      toast.success('Provider created successfully');
      router.push('/dashboard/settings/providers');
    } catch (error: unknown) {
      console.error('API Error:', error);
      const axiosError = error as AxiosError<{ detail?: string; error?: string }>;
      toast.error(axiosError.response?.data?.detail || axiosError.response?.data?.error || 'Failed to create provider');
    } finally {
      setIsLoading(false);
    }
  };

  const onInvalid = (fieldErrors: FieldErrors<ProviderFormValues>) => {
    console.error('Validation Errors:', fieldErrors);
    toast.error('Please check the form for errors');
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title="Add email provider"
        description="Configure a new email sending service."
        backHref="/dashboard/settings/providers"
        backLabel="Back to providers"
      />

      <Card>
        <CardHeader>
          <CardTitle>Provider details</CardTitle>
          <CardDescription>
            Enter the credentials and sender information for your email provider.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Provider name</Label>
              <Input id="name" placeholder="e.g., Corporate SMTP" {...register('name')} />
              {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="provider_type">Provider type</Label>
              <Select
                onValueChange={(val) => {
                  const typed = val as ProviderType;
                  setValue('provider_type', typed);
                  setProviderType(typed);
                }}
                defaultValue="SMTP"
              >
                <SelectTrigger id="provider_type">
                  <SelectValue placeholder="Select provider type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SMTP">SMTP</SelectItem>
                  <SelectItem value="AWS_SES">Amazon SES</SelectItem>
                  <SelectItem value="SENDGRID">SendGrid</SelectItem>
                  <SelectItem value="BREVO">Brevo</SelectItem>
                </SelectContent>
              </Select>
              {errors.provider_type && (
                <p className="text-sm text-destructive">{errors.provider_type.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="from_email">From email</Label>
              <Input id="from_email" placeholder="sender@example.com" {...register('from_email')} />
              {errors.from_email && (
                <p className="text-sm text-destructive">{errors.from_email.message}</p>
              )}
              <p className="text-sm text-muted-foreground">
                The email address that will appear as the sender.
              </p>
            </div>

            {providerType === 'SMTP' && (
              <div className="space-y-4 rounded-lg border border-border bg-muted/40 p-4">
                <h3 className="text-base font-semibold text-foreground">SMTP configuration</h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="smtp_server">SMTP host</Label>
                    <Input id="smtp_server" placeholder="smtp.gmail.com" {...register('smtp_server')} />
                    {errors.smtp_server && (
                      <p className="text-sm text-destructive">{errors.smtp_server.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="smtp_port">Port</Label>
                    <Input id="smtp_port" placeholder="587" {...register('smtp_port')} />
                    {errors.smtp_port && (
                      <p className="text-sm text-destructive">{errors.smtp_port.message}</p>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="smtp_username">Username</Label>
                  <Input id="smtp_username" {...register('smtp_username')} />
                  {errors.smtp_username && (
                    <p className="text-sm text-destructive">{errors.smtp_username.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="smtp_password">Password</Label>
                  <Input id="smtp_password" type="password" {...register('smtp_password')} />
                  {errors.smtp_password && (
                    <p className="text-sm text-destructive">{errors.smtp_password.message}</p>
                  )}
                </div>
                <div className="flex flex-wrap gap-6">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="use_tls"
                      onCheckedChange={(checked) => setValue('use_tls', checked as boolean)}
                      defaultChecked={true}
                    />
                    <Label htmlFor="use_tls">Use TLS</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="use_ssl"
                      onCheckedChange={(checked) => setValue('use_ssl', checked as boolean)}
                    />
                    <Label htmlFor="use_ssl">Use SSL</Label>
                  </div>
                </div>
              </div>
            )}

            {providerType === 'AWS_SES' && (
              <div className="space-y-4 rounded-lg border border-border bg-muted/40 p-4">
                <h3 className="text-base font-semibold text-foreground">AWS SES configuration</h3>
                <div className="space-y-2">
                  <Label htmlFor="aws_access_key_id">Access key ID</Label>
                  <Input id="aws_access_key_id" {...register('aws_access_key_id')} />
                  {errors.aws_access_key_id && (
                    <p className="text-sm text-destructive">{errors.aws_access_key_id.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="aws_secret_access_key">Secret access key</Label>
                  <Input id="aws_secret_access_key" type="password" {...register('aws_secret_access_key')} />
                  {errors.aws_secret_access_key && (
                    <p className="text-sm text-destructive">{errors.aws_secret_access_key.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="aws_session_token">Session token (optional)</Label>
                  <Input id="aws_session_token" type="password" {...register('aws_session_token')} />
                  {errors.aws_session_token && (
                    <p className="text-sm text-destructive">{errors.aws_session_token.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="region_name">Region</Label>
                  <Input id="region_name" placeholder="us-east-1" {...register('region_name')} />
                  {errors.region_name && (
                    <p className="text-sm text-destructive">{errors.region_name.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="configuration_set">Configuration set (opens and bounces)</Label>
                  <Input id="configuration_set" placeholder="my-ses-config-set" {...register('configuration_set')} />
                  <p className="text-sm text-muted-foreground">
                    Optional, but needed for SES open, click, and bounce tracking. Point SNS to{' '}
                    <code className="break-all rounded-md bg-muted px-1.5 py-0.5 font-mono text-sm text-foreground">
                      /api/v1/campaigns/webhooks/ses/
                    </code>
                    .
                  </p>
                </div>
              </div>
            )}

            {['SENDGRID', 'BREVO'].includes(providerType) && (
              <div className="space-y-4 rounded-lg border border-border bg-muted/40 p-4">
                <h3 className="text-base font-semibold text-foreground">API configuration</h3>
                <div className="space-y-2">
                  <Label htmlFor="api_key">API key</Label>
                  <Input id="api_key" type="password" {...register('api_key')} />
                  {errors.api_key && (
                    <p className="text-sm text-destructive">{errors.api_key.message}</p>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  {providerType === 'SENDGRID' ? (
                    <>
                      Configure your SendGrid Event Webhook to{' '}
                      <code className="break-all rounded-md bg-muted px-1.5 py-0.5 font-mono text-sm text-foreground">
                        /api/v1/campaigns/webhooks/sendgrid/
                      </code>{' '}
                      for opens, clicks, and bounces.
                    </>
                  ) : (
                    <>
                      Configure your Brevo webhook to{' '}
                      <code className="break-all rounded-md bg-muted px-1.5 py-0.5 font-mono text-sm text-foreground">
                        /api/v1/campaigns/webhooks/brevo/
                      </code>{' '}
                      for opens, clicks, and bounces.
                    </>
                  )}
                </p>
              </div>
            )}

            <div className="flex flex-col gap-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="is_default"
                  onCheckedChange={(checked) => setValue('is_default', checked as boolean)}
                />
                <Label htmlFor="is_default">Set as default provider</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="auto_health_check"
                  onCheckedChange={(checked) => setValue('auto_health_check', checked as boolean)}
                  defaultChecked={true}
                />
                <Label htmlFor="auto_health_check">Run health check on save</Label>
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>{isLoading ? 'Saving…' : 'Save provider'}</span>
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
