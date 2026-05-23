import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '../services/auth.service';
import { registerSchema, loginSchema, verifyOtpSchema, resendOtpSchema } from '../validators/auth.validator';
import { ApiResponse } from '../utils/api-response';
import { authenticate } from '../middlewares/auth.middleware';
import { setAuthCookie, clearAuthCookie } from '../utils/cookies';
import { UserRepository } from '../repositories/user.repository';
import { ApiError } from '../utils/api-error';

export class AuthController {
  private authService = new AuthService();
  private userRepository = new UserRepository();

  /**
   * Register a new user
   */
  async register(req: NextRequest): Promise<NextResponse> {
    const body = await req.json();
    const validatedData = registerSchema.parse(body);

    const newUser = await this.authService.register(validatedData);

    return ApiResponse.success('Registration successful. Please log in.', newUser, 201);
  }

  /**
   * Login request (authenticates email/password & triggers 2FA email code)
   */
  async login(req: NextRequest): Promise<NextResponse> {
    const body = await req.json();
    const validatedData = loginSchema.parse(body);

    const result = await this.authService.login(validatedData);

    return ApiResponse.success('Verification code sent to your email.', result, 200);
  }

  /**
   * Verify the 2FA OTP code and establish the session cookie
   */
  async verifyOtp(req: NextRequest): Promise<NextResponse> {
    const body = await req.json();
    const validatedData = verifyOtpSchema.parse(body);

    const { accessToken, user } = await this.authService.verifyOtp(validatedData.tempToken, validatedData.otp);

    // Store final session JWT in httpOnly cookie
    await setAuthCookie(accessToken);

    return ApiResponse.success('Login successful.', { user }, 200);
  }

  /**
   * Resend the 2FA OTP code
   */
  async resendOtp(req: NextRequest): Promise<NextResponse> {
    const body = await req.json();
    const validatedData = resendOtpSchema.parse(body);

    await this.authService.resendOtp(validatedData.tempToken);

    return ApiResponse.success('A new verification code has been sent to your email.', null, 200);
  }

  /**
   * Log out the user and clear cookies
   */
  async logout(req: NextRequest): Promise<NextResponse> {
    await clearAuthCookie();
    return ApiResponse.success('Logout successful.', null, 200);
  }

  /**
   * Retrieve the current authenticated user session details
   */
  async me(req: NextRequest): Promise<NextResponse> {
    const userContext = await authenticate(req);
    const user = await this.userRepository.findById(userContext.id);

    if (!user) {
      throw new ApiError('User account not found.', 404);
    }

    if (user.isDisabled) {
      throw new ApiError('Your account has been disabled.', 403);
    }

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    return ApiResponse.success('Session verified.', { user: safeUser }, 200);
  }
}
