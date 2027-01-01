'use client';

import { useCallback, useEffect, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LoadingState } from '@/components/ui/loading-state';
import { ErrorState } from '@/components/ui/error-state';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useOrgAdmin } from '@/contexts/AuthContext';
import { getApiErrorMessage } from '@/config/api-error';
import {
  fetchPackageCatalog,
  upgradePackage,
  type Package,
  type PackageCatalog,
} from '@/features/billing/api';

const FEATURE_FLAGS: Array<{ key: keyof Package; label: string }> = [
  { key: 'custom_domain_allowed', label: 'Custom sending domains' },
  { key: 'org_owned_ses_allowed', label: 'Org-owned SES' },
  { key: 'advanced_analytics', label: 'Advanced analytics' },
  { key: 'priority_support', label: 'Priority support' },
  { key: 'bulk_email_allowed', label: 'Bulk email' },
  { key: 'ab_testing_allowed', label: 'A/B testing' },
];

function formatLimit(value: number | null | undefined): string {
  if (value === null || value === undefined) return 'Unlimited';
  return value.toLocaleString();
}

interface UpgradeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  catalog: PackageCatalog | null;
  onCatalogChange: (catalog: PackageCatalog) => void;
}

export function UpgradeDialog({
  open,
  onOpenChange,
  catalog,
  onCatalogChange,
}: UpgradeDialogProps) {
  const isOrgAdmin = useOrgAdmin();
  const [upgradingId, setUpgradingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchPackageCatalog();
      onCatalogChange(data);
    } catch (err) {
      const message = getApiErrorMessage(err, 'Could not load available plans. Check your connection and try again.');
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [onCatalogChange]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchPackageCatalog()
      .then((data) => {
        if (!cancelled) onCatalogChange(data);
      })
      .catch((err) => {
        if (!cancelled) {
          const message = getApiErrorMessage(err, 'Could not load available plans. Check your connection and try again.');
          setError(message);
          toast.error(message);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, onCatalogChange]);

  const handleUpgrade = async (pkg: Package) => {
    if (!isOrgAdmin) {
      toast.error('Ask an organization admin to upgrade your plan.');
      return;
    }
    setUpgradingId(pkg.id);
    try {
      const result = await upgradePackage(pkg.id);
      onCatalogChange(result);
      toast.success(
        result.changed
          ? `Upgraded to ${result.current_package?.display_name ?? pkg.display_name}`
          : `You're already on ${pkg.display_name}`
      );
      onOpenChange(false);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Upgrade failed'));
    } finally {
      setUpgradingId(null);
    }
  };

  const currentName =
    catalog?.current_package?.display_name
    ?? catalog?.plan_type
    ?? 'Free';
  const packages = catalog?.available_upgrades ?? [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Upgrade your plan</DialogTitle>
          <DialogDescription>
            You are currently on <span className="font-semibold text-foreground">{currentName}</span>.
            Choose a higher-tier plan to unlock more sending volume and features.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <LoadingState label="Loading available plans…" className="min-h-[12rem]" />
        ) : error ? (
          <ErrorState
            title="We couldn't load available plans"
            message={error}
            onRetry={loadCatalog}
          />
        ) : packages.length === 0 ? (
          <p className="py-8 text-center text-base text-muted-foreground">
            No higher-tier plans are available to upgrade to right now.
          </p>
        ) : (
          <div className="grid max-h-[65vh] grid-cols-1 gap-4 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg) => {
              const features = FEATURE_FLAGS.filter((f) => pkg[f.key]);
              const isBusy = upgradingId === pkg.id;
              return (
                <div
                  key={pkg.id}
                  className="flex min-w-0 flex-col rounded-lg border border-border bg-card p-4"
                >
                  <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-lg font-semibold text-foreground break-words">
                        {pkg.display_name}
                      </h3>
                      <p className="text-sm text-muted-foreground break-words">{pkg.name}</p>
                    </div>
                    <Badge variant="default">Upgrade</Badge>
                  </div>
                  {pkg.description ? (
                    <p className="mb-3 text-sm text-muted-foreground break-words">
                      {pkg.description}
                    </p>
                  ) : null}
                  <ul className="mb-4 space-y-1.5 text-sm tabular-nums text-muted-foreground">
                    <li>{formatLimit(pkg.contacts_limit)} contacts</li>
                    <li>{formatLimit(pkg.campaigns_per_month)} campaigns / month</li>
                    <li>{formatLimit(pkg.emails_per_day)} emails / day</li>
                    <li>{formatLimit(pkg.emails_per_month)} emails / month</li>
                    <li>{formatLimit(pkg.max_domains)} sending domains</li>
                    <li>{formatLimit(pkg.max_sender_emails)} sender emails</li>
                  </ul>
                  {features.length > 0 && (
                    <ul className="mb-4 space-y-2 text-sm text-foreground">
                      {features.map((f) => (
                        <li key={f.key} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                          <span>{f.label}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <Button
                    className="mt-auto w-full"
                    disabled={!!upgradingId || !isOrgAdmin}
                    onClick={() => handleUpgrade(pkg)}
                  >
                    {isBusy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                    <span>{isOrgAdmin ? `Upgrade to ${pkg.display_name}` : 'Admin required'}</span>
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
