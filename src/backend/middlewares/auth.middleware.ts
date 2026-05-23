import { NextRequest } from 'next/server';
import { getAuthCookie } from '../utils/cookies';
import { verifyAccessToken } from '../utils/jwt';
import { ApiError } from '../utils/api-error';
import { UserContext } from '../types/auth.types';

/**
 * Server-side helper to authenticate Next.js API requests.
 * Extracts the JWT from cookies, verifies it, and returns the UserContext.
 * Throws ApiError 401 if unauthenticated.
 */
export async function authenticate(req: NextRequest): Promise<UserContext> {
  const token = await getAuthCookie();

  if (!token) {
    throw new ApiError('Unauthorized: Authentication required.', 401);
  }

  try {
    const decoded = await verifyAccessToken(token);
    return {
      id: decoded.userId,
      email: decoded.email,
      role: decoded.role as any,
    };
  } catch (error) {
    throw new ApiError('Unauthorized: Your session has expired or is invalid. Please log in again.', 401);
  }
}
