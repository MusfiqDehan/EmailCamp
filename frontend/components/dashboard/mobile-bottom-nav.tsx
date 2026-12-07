'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, ChevronRight, Ellipsis, LogOut, Settings, X } from 'lucide-react';
import { useAuth, useOrgAdmin, usePlatformAdmin } from '@/contexts/AuthContext';
import { BottomNavBar, BottomNavItem } from '@/components/ui/bottom-nav';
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
  isNavItemActive,
  isSettingsActive,
  mobilePrimaryHrefs,
  orgAdminItems,
  platformAdminItems,
  settingsItems,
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

  const moreMainItems = sidebarItems.filter(
    (item) => !(mobilePrimaryHrefs as readonly string[]).includes(item.href)
  );

  const moreActive = useMemo(() => {
    if (isSettingsActive(pathname)) return true;
    const extraHrefs = [
      ...moreMainItems.map((item) => item.href),
      ...(isPlatformAdmin ? platformAdminItems.map((item) => item.href) : []),
      ...(isOrgAdmin ? orgAdminItems.map((item) => item.href) : []),
    ];
    return extraHrefs.some((href) => isNavItemActive(pathname, href));
  }, [isOrgAdmin, isPlatformAdmin, moreMainItems, pathname]);

  const closeMore = () => setMoreOpen(false);
  const currentPlanName = catalog?.current_package?.name ?? 'Starter';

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
              'fixed inset-x-0 bottom-0 z-50 flex max-h-[85dvh] w-full flex-col rounded-t-xl border-t border-border bg-card text-card-foreground shadow-xl',
              'pb-[env(safe-area-inset-bottom,0px)]'
            )}
          >
            <DialogHeader className="flex flex-row items-center justify-between border-b border-border px-4 py-3 pr-4">
              <div>
                <DialogTitle>More</DialogTitle>
                <DialogDescription className="sr-only">
                  All pages, settings, and account options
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
              <div className="space-y-1">
                <p className="px-3 text-sm font-semibold text-muted-foreground">More tools</p>
                {moreMainItems.map((item) => (
                  <MoreSheetRow
                    key={item.href}
                    item={item}
                    active={isNavItemActive(pathname, item.href)}
                    onNavigate={closeMore}
                  />
                ))}
              </div>

              <div className="space-y-1">
                <p className="px-3 text-sm font-semibold text-muted-foreground">Settings</p>
                <MoreSheetRow
                  item={{ title: 'All settings', href: '/dashboard/settings', icon: Settings }}
                  active={pathname === '/dashboard/settings'}
                  onNavigate={closeMore}
                />
                {settingsItems.map((item) => (
                  <MoreSheetRow
                    key={item.href}
                    item={item}
                    active={isNavItemActive(pathname, item.href)}
                    onNavigate={closeMore}
                  />
                ))}
                {isOrgAdmin &&
                  orgAdminItems.map((item) => (
                    <MoreSheetRow
                      key={item.href}
                      item={item}
                      active={isNavItemActive(pathname, item.href)}
                      onNavigate={closeMore}
                    />
                  ))}
              </div>

              {isPlatformAdmin && (
                <div className="space-y-1">
                  <p className="px-3 text-sm font-semibold text-muted-foreground">Platform admin</p>
                  {platformAdminItems.map((item) => (
                    <MoreSheetRow
                      key={item.href}
                      item={item}
                      active={isNavItemActive(pathname, item.href)}
                      onNavigate={closeMore}
                    />
                  ))}
                </div>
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
                    <span>Your plan: {currentPlanName}</span>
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
