import { NextRequest } from 'next/server';
import { UserController } from '@/backend/controllers/user.controller';
import { catchErrors } from '@/backend/middlewares/error.middleware';

const controller = new UserController();

export const PATCH = catchErrors((req: NextRequest) => controller.updateProfile(req));
