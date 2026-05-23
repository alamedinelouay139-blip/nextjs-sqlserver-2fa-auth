import { NextRequest, NextResponse } from 'next/server';
import { UserService } from '../services/user.service';
import { updateProfileSchema } from '../validators/user.validator';
import { ApiResponse } from '../utils/api-response';
import { authenticate } from '../middlewares/auth.middleware';

export class UserController {
  private userService = new UserService();

  /**
   * Update the current user's profile details
   */
  async updateProfile(req: NextRequest): Promise<NextResponse> {
    // 1. Authenticate user context
    const userContext = await authenticate(req);

    // 2. Parse and validate parameters
    const body = await req.json();
    const validatedData = updateProfileSchema.parse(body);

    // 3. Perform update
    const updatedUser = await this.userService.updateUserProfile(userContext.id, validatedData);

    return ApiResponse.success('Profile updated successfully.', { user: updatedUser }, 200);
  }
}
