'use client';

import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter, useParams } from 'next/navigation';
import { fetchOrgProvider, updateOrgProvider } from '@/features/providers/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { PageHeader } from '@/components/ui/page-header';
import { LoadingState } from '@/components/ui/loading-state';
import { ErrorState } from '@/components/ui/error-state';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { getApiErrorMessage } from '@/config/api-error';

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

export default function EditProviderPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [providerType, setProviderType] = useState<ProviderType>('SMTP');

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<ProviderFormValues>({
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

  const fetchProvider = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      const provider = await fetchOrgProvider<{
        name: string;
        provider_type: ProviderFormValues['provider_type'];
        is_default: boolean;
        is_active: boolean;
        config?: Record<string, unknown>;
      }>(id);
      const config = (provider.config || {}) as Record<string, unknown>;
      const asStr = (val: unknown) => (typeof val === 'string' ? val : val != null ? String(val) : '');
      const asBool = (val: unknown, fallback: boolean) => (typeof val === 'boolean' ? val : fallback);

      setProviderType(provider.provider_type);

      reset({
        name: provider.name,
        provider_type: provider.provider_type,
        is_default: provider.is_default,
        is_active: provider.is_active,
        auto_health_check: false, // Don't auto-check on load
        from_email: asStr(config.from_email),
        // SMTP
        smtp_server: asStr(config.smtp_server),
        smtp_port: asStr(config.smtp_port),
        smtp_username: asStr(config.username),
        smtp_password: '', // Don't populate password for security
        use_tls: asBool(config.use_tls, true),
        use_ssl: asBool(config.use_ssl, false),
        // AWS
        aws_access_key_id: asStr(config.aws_access_key_id),
        aws_secret_access_key: '', // Don't populate secret
        aws_session_token: '',
        region_name: asStr(config.region_name),
        configuration_set: asStr(config.configuration_set),
        // API Key based
        api_key: '', // Don't populate API key
      });
    } catch (err) {
      const message = getApiErrorMessage(err, 'Could not load this provider. Check your connection and try again.');
      setError(message);
      toast.error('Failed to fetch provider details');
    } finally {
      setIsLoading(false);
    }
  }, [id, reset]);

  useEffect(() => {
    fetchProvider();
  }, [fetchProvider]);

  const onSubmit = async (data: ProviderFormValues) => {
    setIsSaving(true);
    try {
      let config: Record<string, unknown> = {};

      if (data.provider_type === 'SMTP') {
        config = {
          smtp_server: data.smtp_server,
          smtp_port: parseInt(data.smtp_port || '587'),
          username: data.smtp_username,
          from_email: data.from_email,
          use_tls: data.use_tls,
          use_ssl: data.use_ssl,
        };
        if (data.smtp_password) config.password = data.smtp_password;
      } else if (data.provider_type === 'AWS_SES') {
        config = {
          aws_access_key_id: data.aws_access_key_id,
          region_name: data.region_name,
          from_email: data.from_email,
          configuration_set: data.configuration_set || undefined,
        };
        if (data.aws_secret_access_key) config.aws_secret_access_key = data.aws_secret_access_key;
        if (data.aws_session_token) config.aws_session_token = data.aws_session_token;
      } else if (['SENDGRID', 'BREVO'].includes(data.provider_type)) {
        config = {
          from_email: data.from_email,
        };
        if (data.api_key) config.api_key = data.api_key;
      }

      const payload = {
        name: data.name,
        provider_type: data.provider_type,
        is_default: data.is_default,
        is_active: data.is_active,
        auto_health_check: data.auto_health_check,
        config: config,
      };

      await updateOrgProvider(id, payload);
      toast.success('Provider updated successfully');
      router.push('/dashboard/settings/providers');
    } catch (err: unknown) {
      console.error('API Error:', err);
      toast.error(getApiErrorMessage(err, 'Failed to update provider'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Edit email provider"
        description="Update your email provider configuration."
        backHref="/dashboard/settings/providers"
        backLabel="Back to providers"
      />

      {isLoading ? (
        <LoadingState label="Loading provider settings…" />
      ) : error ? (
        <ErrorState
          title="We couldn't load provider settings"
          message={error}
          onRetry={fetchProvider}
        />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Provider details</CardTitle>
            <CardDescription>
              Modify the configuration details for your email provider.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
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
                  value={providerType}
                  disabled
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
                <p className="text-sm text-muted-foreground">
                  Provider type cannot be changed after creation.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="from_email">From email</Label>
                <Input id="from_email" placeholder="sender@example.com" {...register('from_email')} />
                {errors.from_email && (
                  <p className="text-sm text-destructive">{errors.from_email.message}</p>
                )}
              </div>

              {providerType === 'SMTP' && (
                <div className="space-y-4 rounded-lg border border-border bg-muted/40 p-4">
                  <h3 className="text-base font-semibold text-foreground">SMTP configuration</h3>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="smtp_server">SMTP host</Label>
                      <Input id="smtp_server" placeholder="smtp.gmail.com" {...register('smtp_server')} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="smtp_port">Port</Label>
                      <Input id="smtp_port" placeholder="587" {...register('smtp_port')} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="smtp_username">Username</Label>
                    <Input id="smtp_username" {...register('smtp_username')} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="smtp_password">Password (leave blank to keep current)</Label>
                    <Input id="smtp_password" type="password" {...register('smtp_password')} />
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
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="aws_secret_access_key">Secret access key (leave blank to keep current)</Label>
                    <Input id="aws_secret_access_key" type="password" {...register('aws_secret_access_key')} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="aws_session_token">Session token (optional)</Label>
                    <Input id="aws_session_token" type="password" {...register('aws_session_token')} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="region_name">Region</Label>
                    <Input id="region_name" placeholder="us-east-1" {...register('region_name')} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="configuration_set">Configuration set (opens and bounces)</Label>
                    <Input id="configuration_set" placeholder="my-ses-config-set" {...register('configuration_set')} />
                    <p className="text-sm text-muted-foreground">
                      Point SNS to{' '}
                      <code className="break-all rounded-md bg-muted px-1.5 py-0.5 font-mono text-sm text-foreground">
                        /api/v1/webhooks/ses/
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
                    <Label htmlFor="api_key">API key (leave blank to keep current)</Label>
                    <Input id="api_key" type="password" {...register('api_key')} />
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="is_default"
                    onCheckedChange={(checked) => setValue('is_default', checked as boolean)}
                    defaultChecked={false}
                  />
                  <Label htmlFor="is_default">Set as default provider</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="is_active"
                    onCheckedChange={(checked) => setValue('is_active', checked as boolean)}
                    defaultChecked={true}
                  />
                  <Label htmlFor="is_active">Provider is active</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="auto_health_check"
                    onCheckedChange={(checked) => setValue('auto_health_check', checked as boolean)}
                  />
                  <Label htmlFor="auto_health_check">Run health check on save</Label>
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={isSaving}>
                {isSaving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                <span>{isSaving ? 'Saving…' : 'Update provider'}</span>
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
