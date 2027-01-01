/**
 * Template and Campaign Management Constants
 */

export { TEMPLATE_CATEGORIES, type TemplateCategory, normalizeTemplateCategory } from '@/features/templates/constants';

export const APPROVAL_STATUS = {
  DRAFT: {
    value: 'DRAFT',
    label: 'Draft',
    color: 'bg-secondary text-secondary-foreground',
    icon: '📝',
  },
  PENDING_APPROVAL: {
    value: 'PENDING_APPROVAL',
    label: 'Pending Approval',
    color: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    icon: '⏳',
  },
  APPROVED: {
    value: 'APPROVED',
    label: 'Approved',
    color: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    icon: '✅',
  },
  REJECTED: {
    value: 'REJECTED',
    label: 'Rejected',
    color: 'bg-destructive/15 text-destructive',
    icon: '❌',
  },
} as const;

export const TEMPLATE_TYPES = {
  GLOBAL: {
    value: 'global',
    label: 'Global Templates',
    description: 'Platform-wide templates available to all organizations',
  },
  ORGANIZATION: {
    value: 'organization',
    label: 'My Templates',
    description: 'Organization-specific templates',
  },
} as const;

export const NOTIFICATION_TYPES = {
  TEMPLATE_UPDATE: {
    value: 'TEMPLATE_UPDATE',
    label: 'Template Updated',
    icon: '🔄',
    color: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
  },
  APPROVAL_REQUEST: {
    value: 'APPROVAL_REQUEST',
    label: 'Approval Request',
    icon: '📋',
    color: 'bg-purple-500/15 text-purple-700 dark:text-purple-300',
  },
  APPROVAL_APPROVED: {
    value: 'APPROVAL_APPROVED',
    label: 'Approved',
    icon: '✅',
    color: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  },
  APPROVAL_REJECTED: {
    value: 'APPROVAL_REJECTED',
    label: 'Rejected',
    icon: '❌',
    color: 'bg-destructive/15 text-destructive',
  },
} as const;

export const CAMPAIGN_STATUS = {
  DRAFT: {
    value: 'DRAFT',
    label: 'Draft',
    color: 'bg-secondary text-secondary-foreground',
  },
  SCHEDULED: {
    value: 'SCHEDULED',
    label: 'Scheduled',
    color: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
  },
  SENDING: {
    value: 'SENDING',
    label: 'Sending',
    color: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  },
  PAUSED: {
    value: 'PAUSED',
    label: 'Paused',
    color: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  },
  SENT: {
    value: 'SENT',
    label: 'Sent',
    color: 'bg-purple-500/15 text-purple-700 dark:text-purple-300',
  },
  CANCELLED: {
    value: 'CANCELLED',
    label: 'Cancelled',
    color: 'bg-destructive/15 text-destructive',
  },
  FAILED: {
    value: 'FAILED',
    label: 'Failed',
    color: 'bg-destructive/15 text-destructive',
  },
} as const;
