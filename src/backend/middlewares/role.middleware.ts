import { UserRole } from '../types/auth.types';
import { ApiError } from '../utils/api-error';

/**
 * Server-side helper to authorize API requests based on roles.
 * Compares the user's current role against the list of authorized roles.
 * Throws ApiError 403 (Forbidden) if unauthorized.
 */
export function authorize(userRole: UserRole, allowedRoles: UserRole[]): void {
  if (!allowedRoles.includes(userRole)) {
    throw new ApiError('Forbidden: Admin access required', 403);
  }
}
