'use client';

import { useCallback, useEffect, useState } from 'react';
import { Loader2, PackagePlus, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { PageHeader } from '@/components/ui/page-header';
import { LoadingState } from '@/components/ui/loading-state';
import { ErrorState } from '@/components/ui/error-state';
import { EmptyState } from '@/components/ui/empty-state';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Package,
  PackageInput,
  createPackage,
  deletePackage,
  fetchPackages,
  updatePackage,
} from '@/features/admin/api';
import { getApiErrorMessage } from '@/config/api-error';

const NUMBER_FIELDS: Array<{ key: keyof PackageInput; label: string }> = [
  { key: 'contacts_limit', label: 'Contacts limit' },
  { key: 'campaigns_per_month', label: 'Campaigns per month' },
  { key: 'emails_per_day', label: 'Emails per day' },
  { key: 'emails_per_month', label: 'Emails per month' },
  { key: 'emails_per_minute', label: 'Emails per minute' },
  { key: 'batch_size', label: 'Batch size' },
  { key: 'api_requests_per_minute', label: 'API requests per minute' },
  { key: 'max_domains', label: 'Max sending domains' },
  { key: 'max_sender_emails', label: 'Max sender emails' },
];

const FLAG_FIELDS: Array<{ key: keyof PackageInput; label: string }> = [
  { key: 'custom_domain_allowed', label: 'Custom domains' },
  { key: 'org_owned_ses_allowed', label: 'Organization-owned SES accounts' },
  { key: 'advanced_analytics', label: 'Advanced analytics' },
  { key: 'priority_support', label: 'Priority support' },
  { key: 'bulk_email_allowed', label: 'Bulk email' },
  { key: 'ab_testing_allowed', label: 'A/B testing' },
];

const EMPTY_FORM: PackageInput = {
  name: '',
  display_name: '',
  description: '',
  is_default: false,
  max_domains: 0,
  max_sender_emails: 0,
  custom_domain_allowed: false,
  org_owned_ses_allowed: false,
};

export default function AdminPackagesPage() {
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Package | null>(null);
  const [form, setForm] = useState<PackageInput>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [pkgToDelete, setPkgToDelete] = useState<Package | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setPackages(await fetchPackages());
    } catch (err) {
      console.error(err);
      setError(
        getApiErrorMessage(err, 'Unable to load plans. Try again in a moment.')
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  };

  const openEdit = (pkg: Package) => {
    setEditing(pkg);
    const nextForm: PackageInput = { ...pkg };
    delete (nextForm as Partial<Package>).id;
    delete (nextForm as Partial<Package>).organization_count;
    setForm(nextForm);
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.display_name) {
      toast.error('Slug and display name are required');
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await updatePackage(editing.id, form);
        toast.success(`Plan "${form.display_name}" updated`);
      } else {
        await createPackage(form);
        toast.success(`Plan "${form.display_name}" created`);
      }
      setDialogOpen(false);
      await load();
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, 'Failed to save plan'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (pkg: Package) => {
    setPkgToDelete(pkg);
  };

  const handleDeleteConfirm = async () => {
    if (!pkgToDelete) return;
    setIsDeleting(true);
    try {
      await deletePackage(pkgToDelete.id);
      toast.success(`Plan "${pkgToDelete.display_name}" deleted`);
      setPkgToDelete(null);
      await load();
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, 'Failed to delete plan'));
    } finally {
      setIsDeleting(false);
    }
  };

  const setNumber = (key: keyof PackageInput, raw: string) => {
    setForm((f) => ({ ...f, [key]: raw === '' ? null : Number(raw) }));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Plans"
        description="Define subscription tiers, sending limits, and included features. Changes apply immediately to organizations on each plan."
        actions={
          <Button onClick={openCreate}>
            <PackagePlus className="h-4 w-4" aria-hidden="true" />
            <span>New plan</span>
          </Button>
        }
      />

      {loading ? (
        <LoadingState label="Loading plans…" />
      ) : error ? (
        <ErrorState
          title="Could not load plans"
          message={error}
          onRetry={load}
        />
      ) : packages.length === 0 ? (
        <EmptyState
          icon={PackagePlus}
          title="No plans yet"
          description="Create your first plan to set sending limits and included features for organizations."
          action={
            <Button onClick={openCreate}>
              <PackagePlus className="h-4 w-4" aria-hidden="true" />
              <span>New plan</span>
            </Button>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Plan</TableHead>
                <TableHead>Domains</TableHead>
                <TableHead>Sender emails</TableHead>
                <TableHead>Emails/day</TableHead>
                <TableHead>Organizations</TableHead>
                <TableHead>Included features</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {packages.map((pkg) => {
                const enabledFlags = FLAG_FIELDS.filter(
                  (f) => pkg[f.key as keyof Package]
                ).map((f) => f.label);

                return (
                  <TableRow key={pkg.id}>
                    <TableCell className="min-w-[200px]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-foreground break-words">
                          {pkg.display_name}
                        </span>
                        <span className="font-mono text-sm text-muted-foreground">
                          ({pkg.name})
                        </span>
                        {pkg.is_default && <Badge variant="secondary">Default</Badge>}
                        {!pkg.is_active && (
                          <Badge variant="destructive">Inactive</Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {pkg.max_domains !== null && pkg.max_domains !== undefined
                        ? pkg.max_domains.toLocaleString()
                        : 'Unlimited'}
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {pkg.max_sender_emails !== null && pkg.max_sender_emails !== undefined
                        ? pkg.max_sender_emails.toLocaleString()
                        : 'Unlimited'}
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {pkg.emails_per_day !== null && pkg.emails_per_day !== undefined
                        ? pkg.emails_per_day.toLocaleString()
                        : 'Unlimited'}
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {(pkg.organization_count ?? 0).toLocaleString()}
                    </TableCell>
                    <TableCell className="max-w-[260px] text-sm text-muted-foreground break-words">
                      {enabledFlags.length > 0 ? enabledFlags.join(', ') : '—'}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEdit(pkg)}
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                          <span>Edit</span>
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(pkg)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                          <span>Delete</span>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editing ? `Edit "${editing.display_name || editing.name}"` : 'New plan'}
            </DialogTitle>
            <DialogDescription>
              Leave any limit empty to allow unlimited usage.
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-[60vh] space-y-6 overflow-y-auto pr-1">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="plan-slug">Slug</Label>
                <Input
                  id="plan-slug"
                  placeholder="growth"
                  value={form.name}
                  disabled={!!editing}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="plan-display-name">Display name</Label>
                <Input
                  id="plan-display-name"
                  placeholder="Growth"
                  value={form.display_name}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, display_name: e.target.value }))
                  }
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="plan-description">Description</Label>
              <Input
                id="plan-description"
                value={form.description ?? ''}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description: e.target.value }))
                }
              />
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-muted-foreground">Limits</h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
                {NUMBER_FIELDS.map(({ key, label }) => {
                  const inputId = `plan-limit-${key}`;
                  return (
                    <div key={key} className="space-y-2">
                      <Label htmlFor={inputId}>{label}</Label>
                      <Input
                        id={inputId}
                        type="number"
                        min={0}
                        value={(form[key] as number | null | undefined) ?? ''}
                        onChange={(e) => setNumber(key, e.target.value)}
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-muted-foreground">
                Included features
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {FLAG_FIELDS.map(({ key, label }) => {
                  const checkId = `plan-flag-${key}`;
                  return (
                    <div key={key} className="flex items-center gap-3">
                      <Checkbox
                        id={checkId}
                        checked={Boolean(form[key])}
                        onCheckedChange={(checked) =>
                          setForm((f) => ({ ...f, [key]: checked === true }))
                        }
                      />
                      <Label
                        htmlFor={checkId}
                        className="cursor-pointer text-sm font-normal"
                      >
                        {label}
                      </Label>
                    </div>
                  );
                })}
                <div className="flex items-center gap-3">
                  <Checkbox
                    id="plan-flag-is-default"
                    checked={Boolean(form.is_default)}
                    onCheckedChange={(checked) =>
                      setForm((f) => ({ ...f, is_default: checked === true }))
                    }
                  />
                  <Label
                    htmlFor="plan-flag-is-default"
                    className="cursor-pointer text-sm font-normal"
                  >
                    Default for new organizations
                  </Label>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              <span>{editing ? 'Save changes' : 'Create plan'}</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(pkgToDelete)}
        onOpenChange={(open) => {
          if (!open) setPkgToDelete(null);
        }}
        title="Delete plan"
        description={`Delete "${pkgToDelete?.display_name || pkgToDelete?.name}"? Move any organizations assigned to this plan first. This action cannot be undone.`}
        confirmLabel="Delete plan"
        variant="destructive"
        busy={isDeleting}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
