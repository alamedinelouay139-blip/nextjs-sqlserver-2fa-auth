import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import * as jose from 'jose';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-default-access-secret-key-32-chars-long';
const secret = new TextEncoder().encode(JWT_SECRET);

/**
 * Edge middleware running on every matched request.
 * Decodes the httpOnly cookie and routes traffic based on authentication status and user roles.
 */
export async function middleware(req: NextRequest) {
  const token = req.cookies.get('auth_token')?.value;
  const { pathname } = req.nextUrl;

  // 1. If token is missing, redirect to /login
  if (!token) {
    const loginUrl = new URL('/login', req.url);
    // Pass original URL as a redirect query parameter (optional, nice-to-have)
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  try {
    // 2. Verify the session access token using jose
    const { payload } = await jose.jwtVerify(token, secret);
    const userRole = payload.role as string;

    const isAdminPath = pathname.startsWith('/admin') || pathname.startsWith('/dashboard/admin');

    // 3. If accessing admin page, assert that the user role is ADMIN
    if (isAdminPath && userRole !== 'ADMIN') {
      const dashboardUrl = new URL('/dashboard', req.url);
      return NextResponse.redirect(dashboardUrl);
    }

    // Allow authenticated request to proceed
    return NextResponse.next();
  } catch (error) {
    console.warn('[MIDDLEWARE AUTH FILTER] Token validation failed. Redirecting to login.');
    // 4. If token is corrupted/expired, clear the cookie and redirect to login
    const response = NextResponse.redirect(new URL('/login', req.url));
    response.cookies.delete('auth_token');
    return response;
  }
}

/**
 * Matcher configuration. Targets private user routes and admin control paths.
 * Excludes assets, static files, login/register routes, and API endpoints.
 */
export const config = {
  matcher: [
    '/dashboard/:path*',
    '/profile/:path*',
    '/settings/:path*',
    '/admin/:path*',
  ],
};
