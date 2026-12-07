'use client';

import { useAuth } from '@/contexts/AuthContext';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { TextSizeControl } from '@/components/ui/text-size-control';
import { BrandLogo } from '@/components/brand-logo';
import {
  AlertCircle,
  Bell,
  Bot,
  HelpCircle,
  LogOut,
  Mail,
  Settings,
  User,
  UserPlus,
} from 'lucide-react';
import Link from 'next/link';
import { useNotifications } from '@/hooks/useNotifications';
import { formatDistanceToNow } from 'date-fns';

export function Header() {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAsRead } = useNotifications();

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'CAMPAIGN_SENT':
        return <Mail className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />;
      case 'CONTACT_ADDED':
        return <UserPlus className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />;
      default:
        return <AlertCircle className="h-4 w-4 shrink-0 text-warning" aria-hidden="true" />;
    }
  };

  const handleNotificationClick = async (notificationId: string, isRead: boolean) => {
    if (!isRead) {
      await markAsRead(notificationId);
    }
  };

  const openAssistant = () => {
    window.dispatchEvent(new Event('open-assistant'));
  };

  const initials = `${user?.first_name?.[0] ?? ''}${user?.last_name?.[0] ?? ''}`.trim() || 'U';

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-2 border-b border-border bg-card px-4 sm:px-6 lg:px-8 xl:px-10">
      {/* Left: brand on mobile/tablet; org name on desktop */}
      <div className="flex min-w-0 items-center gap-3">
        <Link
          href="/dashboard"
          className="inline-flex items-center rounded-md py-1 lg:hidden focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ring"
          aria-label="EmailCampaign Home"
        >
          <BrandLogo size={28} showWordmark={false} className="sm:hidden" />
          <BrandLogo size={30} wordmarkClassName="text-base" className="hidden sm:inline-flex" />
        </Link>

        {user?.organization?.name && (
          <p className="hidden truncate text-sm font-semibold text-muted-foreground lg:block">
            {user.organization.name}
          </p>
        )}
      </div>

      {/* Right controls — all accessible (>=44px), labelled on md+ */}
      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <Button
          type="button"
          variant="ghost"
          onClick={openAssistant}
          className="h-11 min-w-11 gap-2 px-2.5 text-sm font-semibold sm:px-3"
          aria-label="Assistant"
        >
          <Bot className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="hidden md:inline">Assistant</span>
        </Button>

        <TextSizeControl className="px-2.5 sm:px-3" />

        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="relative h-11 min-w-11 gap-2 px-2.5 text-sm font-semibold sm:px-3"
              aria-label={
                unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'
              }
            >
              <Bell className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="hidden xl:inline">Notifications</span>
              {unreadCount > 0 && (
                <span
                  className="inline-flex min-w-[1.35rem] items-center justify-center rounded-full bg-primary px-1.5 py-0.5 text-sm font-bold leading-none text-primary-foreground tabular-nums"
                  aria-hidden="true"
                >
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-[calc(100vw-1.5rem)] max-w-sm p-0"
            align="end"
            forceMount
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <p className="text-base font-semibold text-foreground">Notifications</p>
              {unreadCount > 0 && (
                <span className="text-sm font-semibold text-primary tabular-nums">
                  {unreadCount} unread
                </span>
              )}
            </div>
            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-6 text-center text-base text-muted-foreground">
                  No notifications yet.
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {notifications.slice(0, 5).map((notification) => (
                    <button
                      type="button"
                      key={notification.id}
                      onClick={() => handleNotificationClick(notification.id, notification.is_read)}
                      className={`flex w-full items-start gap-3 p-4 text-left transition-colors hover:bg-muted/60 ${
                        !notification.is_read ? 'bg-accent/50' : ''
                      }`}
                    >
                      <div className="mt-0.5 shrink-0">
                        {getNotificationIcon(notification.notification_type)}
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="text-sm font-semibold leading-snug text-foreground">
                          {notification.title}
                        </p>
                        <p className="line-clamp-2 text-sm text-muted-foreground">
                          {notification.message}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {formatDistanceToNow(new Date(notification.created_at), {
                            addSuffix: true,
                          })}
                        </p>
                      </div>
                      {!notification.is_read && (
                        <span className="shrink-0 text-sm font-semibold text-primary">
                          New
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="border-t border-border p-2">
              <Link
                href="/dashboard/notifications"
                className="flex min-h-11 w-full items-center justify-center rounded-md px-3 text-sm font-semibold text-primary underline underline-offset-4 transition-colors hover:bg-muted"
              >
                See all notifications
              </Link>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        <ThemeToggle className="px-2.5 sm:px-3" />

        {/* Account menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="h-11 min-w-11 gap-2 px-2 text-sm font-semibold"
              aria-label="Account menu"
            >
              <Avatar className="h-8 w-8 border border-border">
                <AvatarImage
                  src={user?.profile_picture}
                  alt={user?.first_name || 'Account'}
                />
                <AvatarFallback className="bg-muted text-sm font-semibold text-foreground">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <span className="hidden max-w-[8rem] truncate lg:inline">
                {user?.first_name || 'Account'}
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-64 p-1.5" align="end" forceMount>
            <DropdownMenuLabel className="p-2.5 font-normal">
              <p className="truncate text-base font-semibold text-foreground">
                {user?.first_name} {user?.last_name}
              </p>
              <p className="truncate text-sm text-muted-foreground">
                {user?.email}
              </p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/dashboard/profile">
                <User className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Profile and plan</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/dashboard/settings">
                <Settings className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Settings</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/docs" target="_blank" rel="noreferrer">
                <HelpCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Help and guides</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={logout}
              className="text-destructive focus:bg-destructive/10 focus:text-destructive"
            >
              <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Sign out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
