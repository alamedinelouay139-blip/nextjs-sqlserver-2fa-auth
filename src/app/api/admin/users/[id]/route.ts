import { NextRequest } from 'next/server';
import { AdminController } from '@/backend/controllers/admin.controller';
import { catchErrors } from '@/backend/middlewares/error.middleware';

const controller = new AdminController();

// Await params promise in accordance with Next.js 15+ Route Handler conventions
type RouteContext = { params: Promise<{ id: string }> };

/**
 * GET admin/users/[id]
 * Fetch profile details for a specific user
 */
export const GET = catchErrors(async (req: NextRequest, { params }: RouteContext) => {
  const { id } = await params;
  return controller.getUserById(req, id);
});

/**
 * PATCH admin/users/[id]
 * Update a user's role or status
 */
export const PATCH = catchErrors(async (req: NextRequest, { params }: RouteContext) => {
  const { id } = await params;
  return controller.updateUser(req, id);
});

/**
 * DELETE admin/users/[id]
 * Permanently delete a user account
 */
export const DELETE = catchErrors(async (req: NextRequest, { params }: RouteContext) => {
  const { id } = await params;
  return controller.deleteUser(req, id);
});
