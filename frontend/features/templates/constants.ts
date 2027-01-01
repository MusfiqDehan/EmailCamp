/**
 * Single authoritative template category list shared across org & platform-admin editors.
 * Matches backend `EmailTemplate.TemplateCategory` TextChoices exactly.
 */
export const TEMPLATE_CATEGORIES = [
  {
    value: 'NEWSLETTER',
    label: 'Newsletter',
    icon: '📧',
    color: 'bg-purple-100 text-purple-800 dark:bg-purple-500/15 dark:text-purple-300',
    description: 'Regular newsletter communications',
  },
  {
    value: 'PROMOTIONAL',
    label: 'Promotional',
    icon: '🎁',
    color: 'bg-green-100 text-green-800 dark:bg-green-500/15 dark:text-green-300',
    description: 'Marketing and promotional campaigns',
  },
  {
    value: 'ANNOUNCEMENT',
    label: 'Announcement',
    icon: '📢',
    color: 'bg-pink-100 text-pink-800 dark:bg-pink-500/15 dark:text-pink-300',
    description: 'Important announcements and updates',
  },
  {
    value: 'EVENT',
    label: 'Event',
    icon: '📅',
    color: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-500/15 dark:text-indigo-300',
    description: 'Event invitations and updates',
  },
  {
    value: 'WELCOME',
    label: 'Welcome',
    icon: '👋',
    color: 'bg-blue-100 text-blue-800 dark:bg-blue-500/15 dark:text-blue-300',
    description: 'Welcome emails for new users or subscribers',
  },
  {
    value: 'FOLLOW_UP',
    label: 'Follow-up',
    icon: '🔔',
    color: 'bg-orange-100 text-orange-800 dark:bg-orange-500/15 dark:text-orange-300',
    description: 'Follow-up and reminder emails',
  },
  {
    value: 'EMAIL_VERIFICATION',
    label: 'Email Verification',
    icon: '✉️',
    color: 'bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300',
    description: 'Account verification and confirmation emails',
  },
  {
    value: 'PASSWORD_RESET',
    label: 'Password Reset',
    icon: '🔑',
    color: 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
    description: 'Password recovery and security reset emails',
  },
  {
    value: 'INVITATION',
    label: 'Invitation',
    icon: '🎟️',
    color: 'bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-300',
    description: 'Workspace, team, or product invitations',
  },
  {
    value: 'REMINDER',
    label: 'Reminder',
    icon: '⏰',
    color: 'bg-teal-100 text-teal-800 dark:bg-teal-500/15 dark:text-teal-300',
    description: 'Scheduled reminders and upcoming notices',
  },
  {
    value: 'NOTIFICATION',
    label: 'Notification',
    icon: '🛎️',
    color: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-500/15 dark:text-cyan-300',
    description: 'System and activity notifications',
  },
  {
    value: 'SUBSCRIPTION_CONFIRMATION',
    label: 'Subscription Confirmation',
    icon: '✅',
    color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300',
    description: 'Subscription opt-in and activation confirmations',
  },
  {
    value: 'SUBSCRIPTION_RENEWAL',
    label: 'Subscription Renewal',
    icon: '🔄',
    color: 'bg-lime-100 text-lime-800 dark:bg-lime-500/15 dark:text-lime-300',
    description: 'Subscription renewal notices and receipts',
  },
  {
    value: 'TRANSACTIONAL',
    label: 'Transactional',
    icon: '💳',
    color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-500/15 dark:text-yellow-300',
    description: 'Transaction confirmations and receipts',
  },
  {
    value: 'OTHER',
    label: 'Other',
    icon: '📄',
    color: 'bg-gray-100 text-gray-800 dark:bg-gray-500/15 dark:text-gray-300',
    description: 'Miscellaneous templates',
  },
] as const;

export type TemplateCategory = (typeof TEMPLATE_CATEGORIES)[number]['value'];

export function normalizeTemplateCategory(value?: string | null): TemplateCategory {
  const upper = (value || 'OTHER').toUpperCase();
  const match = TEMPLATE_CATEGORIES.find((c) => c.value === upper);
  return match ? match.value : 'OTHER';
}
