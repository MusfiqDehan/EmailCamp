'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/config/utils';
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  LogOut,
  Plus,
  Shield,
} from 'lucide-react';
import { useAuth, useOrgAdmin, usePlatformAdmin } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { BrandLogo } from '@/components/brand-logo';
import { UpgradeDialog } from '@/components/dashboard/upgrade-dialog';
import { fetchPackageCatalog, type PackageCatalog } from '@/features/billing/api';
import {
  adminNavGroups,
  getTenantNavGroups,
  isNavItemActive,
  type NavGroup,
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

function SidebarGroupSection({
  group,
  pathname,
}: {
  group: NavGroup;
  pathname: string;
}) {
  return (
    <div className="space-y-1">
      <p className="px-3 pb-0.5 text-sm font-semibold text-muted-foreground">
        {group.label}
      </p>
      <div className="space-y-0.5">
        {group.items.map((item) => (
          <SidebarLink
            key={item.href}
            item={item}
            active={isNavItemActive(pathname, item.href)}
          />
        ))}
      </div>
    </div>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { logout, user } = useAuth();
  const isPlatformAdmin = usePlatformAdmin();
  const isOrgAdmin = useOrgAdmin();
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

  const currentPlanName = catalog?.current_package?.name ?? 'Starter';
  const showPlanLink = Boolean(catalog);
  const initials = `${user?.first_name?.[0] ?? ''}${user?.last_name?.[0] ?? ''}`.trim() || 'U';
  const tenantGroups = getTenantNavGroups(isOrgAdmin);
  const showingAdmin = isPlatformAdmin && pathname.startsWith('/dashboard/admin');

  const handleModeSwitch = (mode: 'tenant' | 'admin') => {
    if (mode === 'admin' && !pathname.startsWith('/dashboard/admin')) {
      router.push('/dashboard/admin');
    } else if (mode === 'tenant' && pathname.startsWith('/dashboard/admin')) {
      router.push('/dashboard');
    }
  };

  return (
    <>
      <aside
        className="hidden h-full w-[17rem] shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex"
        aria-label="Main navigation"
      >
        <div className="airmail-stripe w-full shrink-0" aria-hidden="true" />

        {/* Brand + workspace identity */}
        <div className="shrink-0 border-b border-sidebar-border px-4 py-3.5">
          <Link
            href={showingAdmin ? '/dashboard/admin' : '/dashboard'}
            className="inline-flex items-center rounded-md py-0.5 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <BrandLogo size={34} wordmarkClassName="text-lg text-sidebar-foreground" />
          </Link>
          <p className="mt-1.5 truncate text-sm text-muted-foreground">
            {showingAdmin
              ? 'Platform administration'
              : user?.organization?.name || 'Your workspace'}
          </p>

          {/* Workspace / Platform Admin switcher (platform admins only) */}
          {isPlatformAdmin && (
            <div
              role="group"
              aria-label="Workspace view"
              className="mt-3 grid grid-cols-2 gap-1 rounded-lg border border-sidebar-border bg-background p-1"
            >
              <button
                type="button"
                aria-pressed={!showingAdmin}
                onClick={() => handleModeSwitch('tenant')}
                className={cn(
                  'flex min-h-10 items-center justify-center gap-1.5 rounded-md px-2 text-sm font-semibold transition-colors',
                  !showingAdmin
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                <Briefcase className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Workspace</span>
              </button>
              <button
                type="button"
                aria-pressed={showingAdmin}
                onClick={() => handleModeSwitch('admin')}
                className={cn(
                  'flex min-h-10 items-center justify-center gap-1.5 rounded-md px-2 text-sm font-semibold transition-colors',
                  showingAdmin
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                <Shield className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Admin</span>
              </button>
            </div>
          )}
        </div>

        {/* Navigation groups */}
        <nav
          className="flex-1 space-y-5 overflow-y-auto px-3 py-4"
          aria-label={showingAdmin ? 'Platform admin navigation' : 'Workspace navigation'}
        >
          {!showingAdmin ? (
            <>
              <div className="px-1">
                <Button asChild className="w-full justify-center gap-2">
                  <Link href="/dashboard/campaigns/new">
                    <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>New campaign</span>
                  </Link>
                </Button>
              </div>

              {tenantGroups.map((group) => (
                <SidebarGroupSection
                  key={group.id}
                  group={group}
                  pathname={pathname}
                />
              ))}
            </>
          ) : (
            <>
              {adminNavGroups.map((group) => (
                <SidebarGroupSection
                  key={group.id}
                  group={group}
                  pathname={pathname}
                />
              ))}

              <div className="border-t border-sidebar-border pt-4">
                <button
                  type="button"
                  onClick={() => handleModeSwitch('tenant')}
                  className="flex h-11 w-full items-center gap-3 rounded-md px-3 text-base font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent/60"
                >
                  <ArrowLeft className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span className="truncate">Back to workspace</span>
                </button>
              </div>
            </>
          )}
        </nav>

        {/* Footer */}
        <div className="shrink-0 space-y-2 border-t border-sidebar-border p-3">
          <Link
            href="/docs"
            target="_blank"
            rel="noreferrer"
            className="flex h-11 items-center gap-3 rounded-md px-3 text-base font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent/60 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <BookOpen className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="truncate">Help and guides</span>
          </Link>

          {user && (
            <div className="rounded-lg border border-sidebar-border bg-card p-2.5">
              <div className="flex items-center gap-2.5">
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-muted text-sm font-semibold text-foreground"
                  aria-hidden="true"
                >
                  {initials}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {user.first_name} {user.last_name}
                  </p>
                  <p className="truncate text-sm text-muted-foreground">{user.email}</p>
                </div>
              </div>

              {showPlanLink && (
                <button
                  type="button"
                  onClick={() => setUpgradeOpen(true)}
                  className="mt-2 flex min-h-10 w-full items-center justify-between rounded-md border border-border bg-background px-2.5 py-1.5 text-left text-sm transition-colors hover:bg-muted focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <span className="truncate font-medium text-foreground">
                    Plan: {currentPlanName}
                  </span>
                  <span className="shrink-0 font-semibold text-primary underline underline-offset-4">
                    See plans
                  </span>
                </button>
              )}
            </div>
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
