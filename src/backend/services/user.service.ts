import { UserRepository } from '../repositories/user.repository';
import { hashPassword } from '../utils/hash';
import { ApiError } from '../utils/api-error';
import { SafeUser } from '../types/auth.types';
import { UpdateProfileInput } from '../types/user.types';
import { User } from '@prisma/client';

export class UserService {
  private userRepository = new UserRepository();

  /**
   * Fetch details of a user profile by ID
   */
  async getUserProfile(id: string): Promise<SafeUser> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new ApiError('User not found.', 404);
    }
    return this.toSafeUser(user);
  }

  /**
   * Update the user's profile details (name, email, password)
   */
  async updateUserProfile(id: string, data: UpdateProfileInput): Promise<SafeUser> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new ApiError('User not found.', 404);
    }

    const updateData: Partial<Omit<User, 'id' | 'createdAt' | 'updatedAt'>> = {};

    if (data.name) {
      updateData.name = data.name;
    }

    if (data.email && data.email.toLowerCase() !== user.email.toLowerCase()) {
      const existingUser = await this.userRepository.findByEmail(data.email);
      if (existingUser) {
        throw new ApiError('Email address is already in use.', 400);
      }
      updateData.email = data.email.toLowerCase();
    }

    if (data.password) {
      updateData.passwordHash = await hashPassword(data.password);
    }

    const updatedUser = await this.userRepository.update(id, updateData);
    return this.toSafeUser(updatedUser);
  }

  /**
   * Helper to strip database password details before sending to clients
   */
  private toSafeUser(user: User): SafeUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role as any, // Casts Prisma Role enum to UserRole type
      isDisabled: user.isDisabled,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
