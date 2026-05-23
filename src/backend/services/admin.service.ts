import { UserRepository } from '../repositories/user.repository';
import { ApiError } from '../utils/api-error';
import { SafeUser, UserRole } from '../types/auth.types';
import { User } from '@prisma/client';

export class AdminService {
  private userRepository = new UserRepository();

  /**
   * Fetch all users in the system
   */
  async getAllUsers(): Promise<SafeUser[]> {
    const users = await this.userRepository.findAll();
    return users.map((user) => this.toSafeUser(user));
  }

  /**
   * Fetch a single user profile by their ID
   */
  async getUserById(id: string): Promise<SafeUser> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new ApiError('User not found.', 404);
    }
    return this.toSafeUser(user);
  }

  /**
   * Toggle a user's disabled status
   */
  async disableUser(id: string, isDisabled: boolean): Promise<SafeUser> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new ApiError('User not found.', 404);
    }

    const updatedUser = await this.userRepository.update(id, { isDisabled });
    return this.toSafeUser(updatedUser);
  }

  /**
   * Delete a user record permanently
   */
  async deleteUser(id: string): Promise<void> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new ApiError('User not found.', 404);
    }

    await this.userRepository.delete(id);
  }

  /**
   * Update a user's role (USER <--> ADMIN)
   */
  async changeUserRole(id: string, role: UserRole): Promise<SafeUser> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new ApiError('User not found.', 404);
    }

    const updatedUser = await this.userRepository.update(id, { role });
    return this.toSafeUser(updatedUser);
  }

  /**
   * Helper to map User database records to SafeUser types
   */
  private toSafeUser(user: User): SafeUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role as any,
      isDisabled: user.isDisabled,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
