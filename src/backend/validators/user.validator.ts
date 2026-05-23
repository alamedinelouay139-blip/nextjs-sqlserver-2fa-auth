import { z } from 'zod';

export const updateProfileSchema = z.object({
  name: z.string().min(1, 'Name cannot be empty').max(100, 'Name is too long').optional(),
  email: z.string().email('Invalid email address').max(255, 'Email is too long').optional(),
  password: z.string().min(8, 'Password must be at least 8 characters long').optional(),
});

export const updateRoleSchema = z.object({
  role: z.enum(['USER', 'ADMIN']),
});

export const disableUserSchema = z.object({
  isDisabled: z.boolean(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type UpdateRoleInput = z.infer<typeof updateRoleSchema>;
export type DisableUserInput = z.infer<typeof disableUserSchema>;
