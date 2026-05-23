import { NextRequest } from 'next/server';
import { AdminController } from '@/backend/controllers/admin.controller';
import { catchErrors } from '@/backend/middlewares/error.middleware';

const controller = new AdminController();

export const GET = catchErrors((req: NextRequest) => controller.getAllUsers(req));
