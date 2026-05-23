import { NextRequest } from 'next/server';
import { AuthController } from '@/backend/controllers/auth.controller';
import { catchErrors } from '@/backend/middlewares/error.middleware';

const controller = new AuthController();

export const GET = catchErrors((req: NextRequest) => controller.me(req));
