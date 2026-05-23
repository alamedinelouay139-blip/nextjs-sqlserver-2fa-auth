import { NextRequest, NextResponse } from 'next/server';
import { AdminService } from '../services/admin.service';
import { updateRoleSchema, disableUserSchema } from '../validators/user.validator';
import { ApiResponse } from '../utils/api-response';
import { authenticate } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';
import { UserRole } from '../types/auth.types';

export class AdminController {
  private adminService = new AdminService();

  /**
   * Helper to verify that the request is made by an authorized administrator
   */
  private async checkAdminAuth(req: NextRequest): Promise<void> {
    const userContext = await authenticate(req);
    authorize(userContext.role, ['ADMIN']);
  }

  /**
   * Get all registered users in the system
   */
  async getAllUsers(req: NextRequest): Promise<NextResponse> {
    await this.checkAdminAuth(req);

    const users = await this.adminService.getAllUsers();
    return ApiResponse.success('Fetched all users successfully.', { users }, 200);
  }

  /**
   * Get a single user details by ID
   */
  async getUserById(req: NextRequest, id: string): Promise<NextResponse> {
    await this.checkAdminAuth(req);

    const user = await this.adminService.getUserById(id);
    return ApiResponse.success('Fetched user details successfully.', { user }, 200);
  }

  /**
   * Modify user attributes (toggle status or role)
   */
  async updateUser(req: NextRequest, id: string): Promise<NextResponse> {
    await this.checkAdminAuth(req);

    const body = await req.json();
    let updatedUser;

    // Check if toggling status
    if (body.isDisabled !== undefined) {
      const validated = disableUserSchema.parse(body);
      updatedUser = await this.adminService.disableUser(id, validated.isDisabled);
    }
    // Check if changing role
    else if (body.role !== undefined) {
      const validated = updateRoleSchema.parse(body);
      updatedUser = await this.adminService.changeUserRole(id, validated.role as UserRole);
    } 
    // Bad request if neither parameter is passed
    else {
      return ApiResponse.error('Invalid update body. Provide either role or isDisabled.', 400);
    }

    return ApiResponse.success('User updated successfully.', { user: updatedUser }, 200);
  }

  /**
   * Delete a user by ID
   */
  async deleteUser(req: NextRequest, id: string): Promise<NextResponse> {
    await this.checkAdminAuth(req);

    await this.adminService.deleteUser(id);
    return ApiResponse.success('User deleted successfully.', null, 200);
  }
}
