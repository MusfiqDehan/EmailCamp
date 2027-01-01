import apiClient from '@/lib/api-client';
import { unwrap } from '@/types/api';

export interface Package {
  id: string;
  name: string;
  display_name: string;
  description: string;
  is_default: boolean;
  is_active: boolean;
  sort_order: number;
  contacts_limit: number | null;
  campaigns_per_month: number | null;
  emails_per_day: number | null;
  emails_per_month: number | null;
  emails_per_minute: number | null;
  batch_size: number | null;
  api_requests_per_minute: number | null;
  max_domains: number | null;
  max_sender_emails: number | null;
  custom_domain_allowed: boolean;
  advanced_analytics: boolean;
  priority_support: boolean;
  bulk_email_allowed: boolean;
  ab_testing_allowed: boolean;
  org_owned_ses_allowed: boolean;
  organization_count?: number;
}

export type PackageInput = Partial<Omit<Package, 'id' | 'organization_count'>> & {
  name: string;
  display_name: string;
};

export interface PackageCatalog {
  current_package: Package | null;
  plan_type: string;
  is_starter: boolean;
  can_upgrade: boolean;
  available_upgrades: Package[];
}

export interface PackageUpgradeResult extends PackageCatalog {
  changed: boolean;
  effective_limits: Record<string, number | boolean | null>;
}

export const fetchPackageCatalog = async (): Promise<PackageCatalog> => {
  const response = await apiClient.get('/billing/packages/catalog/');
  return unwrap<PackageCatalog>(response);
};

export const upgradePackage = async (packageId: string): Promise<PackageUpgradeResult> => {
  const response = await apiClient.post('/billing/packages/upgrade/', {
    package_id: packageId,
  });
  return unwrap<PackageUpgradeResult>(response);
};
