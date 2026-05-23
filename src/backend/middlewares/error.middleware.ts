import { NextRequest, NextResponse } from 'next/server';
import { ApiError } from '../utils/api-error';
import { ApiResponse } from '../utils/api-response';
import { ZodError } from 'zod';

type RouteHandler = (req: NextRequest, context: any) => Promise<NextResponse> | NextResponse;

/**
 * Functional wrapper for Next.js Route Handlers to catch errors in service/controller layers.
 * Normalizes custom ApiErrors, Zod validation errors, and Prisma errors into consistent API JSON.
 */
export function catchErrors(handler: RouteHandler) {
  return async (req: NextRequest, context: any = {}): Promise<NextResponse> => {
    try {
      return await handler(req, context);
    } catch (error: any) {
      console.error(`[API ERROR] Path: ${req.nextUrl.pathname} -`, error);

      // 1. Check if custom ApiError
      if (error instanceof ApiError) {
        return ApiResponse.error(error.message, error.statusCode, error.errors);
      }

      // 2. Check if Zod Validation Error
      if (error instanceof ZodError) {
        const formattedErrors: Record<string, string[]> = {};
        error.issues.forEach((err) => {
          const path = err.path.join('.') || 'body';
          if (!formattedErrors[path]) {
            formattedErrors[path] = [];
          }
          formattedErrors[path].push(err.message);
        });
        return ApiResponse.error('Request validation failed.', 400, formattedErrors);
      }

      // 3. Prisma Database Error Handling
      if (error.code && typeof error.code === 'string') {
        if (error.code === 'P2002') {
          return ApiResponse.error('A record with that unique field value already exists.', 409);
        }
        if (error.code === 'P2025') {
          return ApiResponse.error('The requested record could not be found.', 404);
        }
        return ApiResponse.error('A database operation failure occurred.', 500);
      }

      // 4. Default Internal Server Error
      const isDev = process.env.NODE_ENV !== 'production';
      const message = isDev ? error.message || 'Unknown server error.' : 'An internal server error occurred.';
      return ApiResponse.error(message, 500);
    }
  };
}
