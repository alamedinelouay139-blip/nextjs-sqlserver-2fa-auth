import { NextRequest } from 'next/server';
import { UserContext } from './auth.types';

export interface AuthenticatedRequest extends NextRequest {
  user?: UserContext;
}

export interface UpdateProfileInput {
  name?: string;
  email?: string;
  password?: string;
}
