import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PROTECTED_PREFIX = '/dashboard';
const AUTH_ROUTES = ['/login', '/signup'];

/**
 * Next.js 16 server-side route guard using HttpOnly session cookies.
 * Provides instant redirects before rendering protected shells; the backend
 * always remains the security authority for every API request.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasSessionCookie = Boolean(
    request.cookies.get('access_token')?.value ||
      request.cookies.get('refresh_token')?.value
  );

  if (pathname.startsWith(PROTECTED_PREFIX) && !hasSessionCookie) {
    const loginUrl = new URL('/login', request.url);
    const nextPath = `${pathname}${search}`;
    if (nextPath && nextPath.startsWith('/')) {
      loginUrl.searchParams.set('next', nextPath);
    }
    return NextResponse.redirect(loginUrl);
  }

  if (AUTH_ROUTES.includes(pathname) && hasSessionCookie) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/login', '/signup'],
};
