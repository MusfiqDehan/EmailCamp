'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen,
  Briefcase,
  ChevronRight,
  Ellipsis,
  LogOut,
  Plus,
  Shield,
  X,
} from 'lucide-react';
import { useAuth, useOrgAdmin, usePlatformAdmin } from '@/contexts/AuthContext';
import { BottomNavBar, BottomNavItem } from '@/components/ui/bottom-nav';
import { BrandLogo } from '@/components/brand-logo';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from '@/components/ui/dialog';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { cn } from '@/config/utils';
import { UpgradeDialog } from '@/components/dashboard/upgrade-dialog';
import { fetchPackageCatalog, type PackageCatalog } from '@/services/packages';
import {
  adminNavGroups,
  getTenantNavGroups,
  isNavItemActive,
  isSettingsActive,
  mobilePrimaryHrefs,
  platformAdminItems,
  sidebarItems,
  type NavItem,
} from '@/components/dashboard/nav-config';

function MoreSheetRow({
  item,
  active,
  onNavigate,
}: {
  item: NavItem;
  active: boolean;
  onNavigate: () => void;
}) {
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex min-h-12 items-center justify-between gap-3 rounded-md px-3 py-2.5 text-base transition-colors',
        'focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ring',
        active
          ? 'bg-accent font-semibold text-accent-foreground'
          : 'font-medium text-foreground hover:bg-muted'
      )}
    >
      <span className="flex min-w-0 items-center gap-3">
        <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span className="truncate">{item.title}</span>
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    </Link>
  );
}

export function MobileBottomNav() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const isPlatformAdmin = usePlatformAdmin();
  const isOrgAdmin = useOrgAdmin();
  const [moreOpen, setMoreOpen] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [catalog, setCatalog] = useState<PackageCatalog | null>(null);
  const [sheetTabOverride, setSheetTabOverride] = useState<'tenant' | 'admin' | null>(null);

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

  const primaryItems = mobilePrimaryHrefs
    .map((href) => sidebarItems.find((item) => item.href === href))
    .filter((item): item is NavItem => Boolean(item));

  const tenantGroups = getTenantNavGroups(isOrgAdmin);

  const moreActive = useMemo(() => {
    if (isSettingsActive(pathname)) return true;
    const extraHrefs = [
      '/dashboard/templates',
      '/dashboard/logs',
      ...(isPlatformAdmin ? platformAdminItems.map((item) => item.href) : []),
    ];
    return extraHrefs.some((href) => isNavItemActive(pathname, href));
  }, [isPlatformAdmin, pathname]);

  const closeMore = () => {
    setMoreOpen(false);
    setSheetTabOverride(null);
  };
  const currentPlanName = catalog?.current_package?.name ?? 'Starter';
  const defaultTab = pathname.startsWith('/dashboard/admin') ? 'admin' : 'tenant';
  const showingAdmin = isPlatformAdmin && (sheetTabOverride ?? defaultTab) === 'admin';

  return (
    <>
      <BottomNavBar label="Main navigation">
        {primaryItems.map((item) => (
          <BottomNavItem
            key={item.href}
            href={item.href}
            icon={item.icon}
            label={item.shortTitle ?? item.title}
            active={isNavItemActive(pathname, item.href)}
          />
        ))}
        <BottomNavItem
          icon={Ellipsis}
          label="More"
          active={moreActive || moreOpen}
          onClick={() => setMoreOpen(true)}
          ariaExpanded={moreOpen}
          ariaHasPopup="dialog"
          ariaControls="dashboard-more-sheet"
        />
      </BottomNavBar>

      <Dialog open={moreOpen} onOpenChange={setMoreOpen}>
        <DialogPortal>
          <DialogOverlay />
          <DialogPrimitive.Content
            id="dashboard-more-sheet"
            className={cn(
              'fixed inset-x-0 bottom-0 z-50 flex max-h-[85dvh] w-full flex-col overflow-hidden rounded-t-xl border-t border-border bg-card text-card-foreground shadow-xl',
              'pb-[env(safe-area-inset-bottom,0px)]'
            )}
          >
            <div className="airmail-stripe w-full shrink-0" aria-hidden="true" />
            <DialogHeader className="flex flex-row items-center justify-between border-b border-border px-4 py-3 pr-4">
              <div className="flex items-center gap-2.5">
                <BrandLogo size={26} wordmarkClassName="text-base" />
                <DialogTitle className="sr-only">Navigation menu</DialogTitle>
                <DialogDescription className="sr-only">
                  All workspace pages, settings, and platform administration options
                </DialogDescription>
              </div>
              <DialogPrimitive.Close asChild>
                <Button variant="ghost" size="sm" aria-label="Close menu">
                  <X className="h-4 w-4" aria-hidden="true" />
                  <span>Close</span>
                </Button>
              </DialogPrimitive.Close>
            </DialogHeader>

            <div className="space-y-5 overflow-y-auto px-4 py-4">
              {isPlatformAdmin && (
                <div
                  role="group"
                  aria-label="Workspace view"
                  className="grid grid-cols-2 gap-1 rounded-lg border border-border bg-background p-1"
                >
                  <button
                    type="button"
                    aria-pressed={!showingAdmin}
                    onClick={() => setSheetTabOverride('tenant')}
                    className={cn(
                      'flex min-h-11 items-center justify-center gap-2 rounded-md px-3 text-sm font-semibold transition-colors',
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
                    onClick={() => setSheetTabOverride('admin')}
                    className={cn(
                      'flex min-h-11 items-center justify-center gap-2 rounded-md px-3 text-sm font-semibold transition-colors',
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

              {!showingAdmin ? (
                <>
                  <Button asChild size="lg" className="w-full justify-center gap-2">
                    <Link href="/dashboard/campaigns/new" onClick={closeMore}>
                      <Plus className="h-5 w-5 shrink-0" aria-hidden="true" />
                      <span>New campaign</span>
                    </Link>
                  </Button>

                  {tenantGroups.map((group) => (
                    <div key={group.id} className="space-y-1">
                      <p className="px-3 text-sm font-semibold text-muted-foreground">
                        {group.label}
                      </p>
                      {group.items.map((item) => (
                        <MoreSheetRow
                          key={item.href}
                          item={item}
                          active={isNavItemActive(pathname, item.href)}
                          onNavigate={closeMore}
                        />
                      ))}
                    </div>
                  ))}
                </>
              ) : (
                <>
                  {adminNavGroups.map((group) => (
                    <div key={group.id} className="space-y-1">
                      <p className="px-3 text-sm font-semibold text-muted-foreground">
                        {group.label}
                      </p>
                      {group.items.map((item) => (
                        <MoreSheetRow
                          key={item.href}
                          item={item}
                          active={isNavItemActive(pathname, item.href)}
                          onNavigate={closeMore}
                        />
                      ))}
                    </div>
                  ))}
                </>
              )}

              <div className="space-y-1 border-t border-border pt-4">
                <Link
                  href="/docs"
                  target="_blank"
                  rel="noreferrer"
                  onClick={closeMore}
                  className="flex min-h-12 items-center gap-3 rounded-md px-3 py-2.5 text-base font-medium text-foreground transition-colors hover:bg-muted"
                >
                  <BookOpen className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>Help and guides</span>
                </Link>

                {catalog && (
                  <button
                    type="button"
                    onClick={() => {
                      closeMore();
                      setUpgradeOpen(true);
                    }}
                    className="flex min-h-12 w-full items-center justify-between rounded-md px-3 py-2.5 text-left text-base font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    <span>Plan: {currentPlanName}</span>
                    <span className="font-semibold text-primary underline underline-offset-4">
                      See plans
                    </span>
                  </button>
                )}

                <Button
                  variant="ghost"
                  className="w-full justify-start gap-3 text-base text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => {
                    closeMore();
                    logout();
                  }}
                >
                  <LogOut className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>Sign out</span>
                </Button>

                {user && (
                  <p className="truncate px-3 pt-1 text-sm text-muted-foreground">
                    Signed in as {user.first_name} {user.last_name} ({user.email})
                  </p>
                )}
              </div>
            </div>
          </DialogPrimitive.Content>
        </DialogPortal>
      </Dialog>

      <UpgradeDialog
        open={upgradeOpen}
        onOpenChange={setUpgradeOpen}
        catalog={catalog}
        onCatalogChange={setCatalog}
      />
    </>
  );
}
