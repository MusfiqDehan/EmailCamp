'use client';

import { usePathname } from 'next/navigation';
import { Briefcase, Shield } from 'lucide-react';
import { useOrgAdmin, usePlatformAdmin } from '@/contexts/AuthContext';
import { BottomNavBar, BottomNavItem } from '@/components/ui/bottom-nav';
import {
  adminNavGroups,
  getTenantNavGroups,
  isNavItemActive,
} from '@/components/dashboard/nav-config';

export function MobileBottomNav() {
  const pathname = usePathname();
  const isPlatformAdmin = usePlatformAdmin();
  const isOrgAdmin = useOrgAdmin();

  const isAdminArea = isPlatformAdmin && pathname.startsWith('/dashboard/admin');
  const items = isAdminArea
    ? adminNavGroups.flatMap((group) => group.items)
    : getTenantNavGroups(isOrgAdmin).flatMap((group) => group.items);

  return (
    <BottomNavBar label={isAdminArea ? 'Platform admin navigation' : 'Workspace navigation'}>
      {items.map((item) => (
        <BottomNavItem
          key={item.href}
          href={item.href}
          icon={item.icon}
          label={item.shortTitle ?? item.title}
          active={isNavItemActive(pathname, item.href)}
        />
      ))}

      {isPlatformAdmin && (
        <>
          <span
            aria-hidden="true"
            className="my-3 w-px shrink-0 bg-border"
          />
          {isAdminArea ? (
            <BottomNavItem
              href="/dashboard"
              icon={Briefcase}
              label="Workspace"
            />
          ) : (
            <BottomNavItem
              href="/dashboard/admin"
              icon={Shield}
              label="Admin"
            />
          )}
        </>
      )}
    </BottomNavBar>
  );
}
