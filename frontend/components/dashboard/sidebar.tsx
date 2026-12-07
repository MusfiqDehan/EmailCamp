'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/config/utils';
import { BookOpen, LogOut, Settings } from 'lucide-react';
import { useAuth, usePlatformAdmin } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { BrandLogo } from '@/components/brand-logo';
import { UpgradeDialog } from '@/components/dashboard/upgrade-dialog';
import { fetchPackageCatalog, type PackageCatalog } from '@/services/packages';
import {
  isNavItemActive,
  isSettingsActive,
  platformAdminItems,
  sidebarItems,
  type NavItem,
} from '@/components/dashboard/nav-config';

function SidebarLink({
  item,
  active,
}: {
  item: NavItem;
  active: boolean;
}) {
  return (
    <Link
      href={item.href}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'relative flex h-11 items-center gap-3 rounded-md px-3 text-base transition-colors',
        'focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ring',
        active
          ? 'bg-sidebar-accent font-semibold text-sidebar-accent-foreground'
          : 'font-medium text-sidebar-foreground hover:bg-sidebar-accent/60'
      )}
    >
      {active && (
        <span
          className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-primary"
          aria-hidden="true"
        />
      )}
      <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span className="truncate">{item.title}</span>
    </Link>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const { logout, user } = useAuth();
  const isPlatformAdmin = usePlatformAdmin();
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [catalog, setCatalog] = useState<PackageCatalog | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchPackageCatalog()
      .then((data) => {
        if (!cancelled) setCatalog(data);
      })
      .catch(() => {
        if (!cancelled) setCatalog(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const settingsActive = isSettingsActive(pathname);
  const currentPlanName = catalog?.current_package?.name ?? 'Starter';
  const showPlanLink = Boolean(catalog);
  const initials = `${user?.first_name?.[0] ?? ''}${user?.last_name?.[0] ?? ''}`.trim() || 'U';

  return (
    <>
      <aside
        className="hidden h-full w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex"
        aria-label="Main navigation"
      >
        <div className="airmail-stripe w-full shrink-0" aria-hidden="true" />

        <div className="flex h-16 shrink-0 items-center border-b border-sidebar-border px-4">
          <Link
            href="/dashboard"
            className="inline-flex items-center rounded-md py-1 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <BrandLogo size={32} wordmarkClassName="text-lg text-sidebar-foreground" />
          </Link>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Dashboard">
          {sidebarItems.map((item) => (
            <SidebarLink
              key={item.href}
              item={item}
              active={isNavItemActive(pathname, item.href)}
            />
          ))}

          <div className="my-3 h-px bg-sidebar-border" role="separator" />

          <Link
            href="/dashboard/settings"
            aria-current={settingsActive ? 'page' : undefined}
            className={cn(
              'relative flex h-11 items-center gap-3 rounded-md px-3 text-base transition-colors',
              'focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ring',
              settingsActive
                ? 'bg-sidebar-accent font-semibold text-sidebar-accent-foreground'
                : 'font-medium text-sidebar-foreground hover:bg-sidebar-accent/60'
            )}
          >
            {settingsActive && (
              <span
                className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-primary"
                aria-hidden="true"
              />
            )}
            <Settings className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="truncate">Settings</span>
          </Link>

          <Link
            href="/docs"
            target="_blank"
            rel="noreferrer"
            className="flex h-11 items-center gap-3 rounded-md px-3 text-base font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent/60 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <BookOpen className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="truncate">Help and guides</span>
          </Link>

          {isPlatformAdmin && (
            <div className="pt-4">
              <p className="mb-1.5 px-3 text-sm font-semibold text-muted-foreground">
                Platform admin
              </p>
              <div className="space-y-1">
                {platformAdminItems.map((item) => (
                  <SidebarLink
                    key={item.href}
                    item={item}
                    active={isNavItemActive(pathname, item.href)}
                  />
                ))}
              </div>
            </div>
          )}
        </nav>

        <div className="shrink-0 space-y-2 border-t border-sidebar-border p-3">
          {user && (
            <div className="flex items-center gap-3 px-2 py-1">
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-muted text-sm font-semibold text-foreground"
                aria-hidden="true"
              >
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-sidebar-foreground">
                  {user.first_name} {user.last_name}
                </p>
                <p className="truncate text-sm text-muted-foreground">{user.email}</p>
              </div>
            </div>
          )}

          {showPlanLink && (
            <button
              type="button"
              onClick={() => setUpgradeOpen(true)}
              className="flex min-h-11 w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent/60 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <span className="truncate">Your plan: {currentPlanName}</span>
              <span className="shrink-0 font-semibold text-primary underline underline-offset-4">
                See plans
              </span>
            </button>
          )}

          <Button
            variant="ghost"
            className="w-full justify-start gap-3 text-base text-sidebar-foreground hover:bg-destructive/10 hover:text-destructive"
            onClick={logout}
          >
            <LogOut className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>Sign out</span>
          </Button>
        </div>
      </aside>

      <UpgradeDialog
        open={upgradeOpen}
        onOpenChange={setUpgradeOpen}
        catalog={catalog}
        onCatalogChange={setCatalog}
      />
    </>
  );
}
