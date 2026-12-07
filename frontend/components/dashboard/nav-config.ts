import {
  AtSign,
  BarChart3,
  Bell,
  Building2,
  CheckSquare,
  FileText,
  Globe,
  Home,
  Inbox,
  KeyRound,
  Package,
  Send,
  Server,
  Settings,
  Shield,
  UserCircle,
  Users,
  UsersRound,
  type LucideIcon,
} from 'lucide-react';

export type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  shortTitle?: string;
  description?: string;
};

export type NavGroup = {
  id: string;
  label: string;
  items: NavItem[];
};

export const sidebarItems: NavItem[] = [
  {
    title: 'Home',
    href: '/dashboard',
    icon: Home,
    shortTitle: 'Home',
  },
  {
    title: 'Campaigns',
    href: '/dashboard/campaigns',
    icon: Send,
    shortTitle: 'Campaigns',
  },
  {
    title: 'Contacts',
    href: '/dashboard/contacts',
    icon: Users,
    shortTitle: 'Contacts',
  },
  {
    title: 'Templates',
    href: '/dashboard/templates',
    icon: FileText,
    shortTitle: 'Templates',
  },
  {
    title: 'Replies',
    href: '/dashboard/inbox',
    icon: Inbox,
    shortTitle: 'Replies',
  },
  {
    title: 'Reports',
    href: '/dashboard/logs',
    icon: BarChart3,
    shortTitle: 'Reports',
  },
];

export const sendingSettingsItems: NavItem[] = [
  {
    title: 'Sending domains',
    href: '/dashboard/domains',
    icon: Globe,
    description: 'Confirm you own your domain so your emails land in the inbox, not spam.',
  },
  {
    title: 'Sender emails',
    href: '/dashboard/sender-emails',
    icon: AtSign,
    description: 'Manage the "From" names and addresses people see when you send.',
  },
  {
    title: 'Email providers',
    href: '/dashboard/settings/providers',
    icon: Server,
    description: 'Connect the email service that sends your campaigns (advanced setup).',
  },
];

export const accountSettingsItems: NavItem[] = [
  {
    title: 'Profile and plan',
    href: '/dashboard/profile',
    icon: UserCircle,
    description: 'Update your name, text size preference, and current plan.',
  },
  {
    title: 'Notifications',
    href: '/dashboard/notifications',
    icon: Bell,
    description: 'View alerts and choose how EmailCampaign notifies you.',
  },
  {
    title: 'Password and security',
    href: '/dashboard/settings#password',
    icon: KeyRound,
    description: 'Change your sign-in password.',
  },
];

export const settingsItems: NavItem[] = [
  ...sendingSettingsItems,
  ...accountSettingsItems,
];

export const orgAdminItems: NavItem[] = [
  {
    title: 'Team',
    href: '/dashboard/team',
    icon: UsersRound,
    shortTitle: 'Team',
    description: 'See team members and organization sending activity.',
  },
];

export const platformAdminItems: NavItem[] = [
  {
    title: 'Admin overview',
    href: '/dashboard/admin',
    icon: Shield,
    shortTitle: 'Admin',
  },
  {
    title: 'Organizations',
    href: '/dashboard/admin/organizations',
    icon: Building2,
    shortTitle: 'Orgs',
  },
  {
    title: 'Plans',
    href: '/dashboard/admin/packages',
    icon: Package,
    shortTitle: 'Plans',
  },
  {
    title: 'Approvals',
    href: '/dashboard/admin/approvals',
    icon: CheckSquare,
    shortTitle: 'Approvals',
  },
  {
    title: 'Shared templates',
    href: '/dashboard/admin/templates',
    icon: FileText,
    shortTitle: 'Shared',
  },
  {
    title: 'All domains',
    href: '/dashboard/admin/domains',
    icon: Globe,
    shortTitle: 'Domains',
  },
];

/**
 * Grouped tenant sidebar navigation:
 * Organized around the natural email-sending workflow.
 */
export function getTenantNavGroups(isOrgAdmin: boolean): NavGroup[] {
  const setupItems: NavItem[] = [
    {
      title: 'Sending domains',
      href: '/dashboard/domains',
      icon: Globe,
      shortTitle: 'Domains',
    },
    {
      title: 'Sender emails',
      href: '/dashboard/sender-emails',
      icon: AtSign,
      shortTitle: 'Senders',
    },
    ...(isOrgAdmin ? orgAdminItems : []),
    {
      title: 'Settings',
      href: '/dashboard/settings',
      icon: Settings,
      shortTitle: 'Settings',
    },
  ];

  return [
    {
      id: 'overview',
      label: 'Overview',
      items: [sidebarItems[0]],
    },
    {
      id: 'email-marketing',
      label: 'Campaigns & audience',
      items: [sidebarItems[1], sidebarItems[2], sidebarItems[3]],
    },
    {
      id: 'activity',
      label: 'Responses & results',
      items: [sidebarItems[4], sidebarItems[5]],
    },
    {
      id: 'setup',
      label: 'Sending & workspace',
      items: setupItems,
    },
  ];
}

/**
 * Grouped platform admin sidebar navigation:
 * Separates tenant/billing management from moderation and infrastructure.
 */
export const adminNavGroups: NavGroup[] = [
  {
    id: 'platform-tenants',
    label: 'Platform & tenants',
    items: [
      platformAdminItems[0], // Admin overview
      platformAdminItems[1], // Organizations
      platformAdminItems[2], // Plans
    ],
  },
  {
    id: 'platform-content',
    label: 'Templates & approvals',
    items: [
      platformAdminItems[3], // Approvals
      platformAdminItems[4], // Shared templates
    ],
  },
  {
    id: 'platform-deliverability',
    label: 'Deliverability',
    items: [
      platformAdminItems[5], // All domains
    ],
  },
];

export const mobilePrimaryHrefs = [
  '/dashboard',
  '/dashboard/campaigns',
  '/dashboard/contacts',
  '/dashboard/inbox',
] as const;

export function isNavItemActive(pathname: string, href: string) {
  const cleanHref = href.split('#')[0];
  if (cleanHref === '/dashboard') {
    return pathname === '/dashboard';
  }
  if (cleanHref === '/dashboard/admin') {
    return pathname === '/dashboard/admin';
  }
  if (cleanHref === '/dashboard/settings') {
    return isSettingsHubActive(pathname);
  }
  return pathname === cleanHref || pathname.startsWith(`${cleanHref}/`);
}

export function isSettingsHubActive(pathname: string) {
  const prefixes = [
    '/dashboard/settings',
    '/dashboard/notifications',
    '/dashboard/profile',
  ];
  return prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export function isSettingsActive(pathname: string) {
  const prefixes = [
    '/dashboard/settings',
    '/dashboard/domains',
    '/dashboard/sender-emails',
    '/dashboard/team',
    '/dashboard/notifications',
    '/dashboard/profile',
  ];
  return prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}
