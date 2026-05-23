export type UserRole = 'USER' | 'ADMIN';

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isDisabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserContext {
  id: string;
  email: string;
  role: UserRole;
}

export interface LoginResponseData {
  requiresOtp: boolean;
  tempToken?: string;
  user?: {
    id: string;
    name: string;
    email: string;
    role: UserRole;
  };
}
