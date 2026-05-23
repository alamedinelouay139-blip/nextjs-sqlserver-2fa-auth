import { UserRepository } from '../repositories/user.repository';
import { OtpService } from './otp.service';
import { EmailService } from './email.service';
import { TokenService } from './token.service';
import { comparePassword, hashPassword } from '../utils/hash';
import { ApiError } from '../utils/api-error';
import { SafeUser } from '../types/auth.types';
import { RegisterInput, LoginInput } from '../validators/auth.validator';
import { User } from '@prisma/client';

export class AuthService {
  private userRepository = new UserRepository();
  private otpService = new OtpService();
  private emailService = new EmailService();
  private tokenService = new TokenService();

  /**
   * Registers a new user with standard USER role
   */
  async register(data: RegisterInput): Promise<SafeUser> {
    const existingUser = await this.userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new ApiError('Email address is already registered.', 400);
    }

    const passwordHash = await hashPassword(data.password);
    const user = await this.userRepository.create({
      name: data.name,
      email: data.email.toLowerCase(),
      passwordHash,
      role: 'USER',
    });

    return this.toSafeUser(user);
  }

  /**
   * Validates credentials and fires 2FA verification flow
   */
  async login(data: LoginInput): Promise<{ requiresOtp: boolean; tempToken: string }> {
    const user = await this.userRepository.findByEmail(data.email);
    if (!user) {
      throw new ApiError('Invalid email or password.', 401);
    }

    if (user.isDisabled) {
      throw new ApiError('Your account has been disabled. Please contact support.', 403);
    }

    const passwordMatch = await comparePassword(data.password, user.passwordHash);
    if (!passwordMatch) {
      throw new ApiError('Invalid email or password.', 401);
    }

    // Generate 6-digit OTP code
    const code = await this.otpService.generateAndSaveOtp(user.id);

    // Send code to email (logs to console in local development)
    await this.emailService.sendOtpEmail(user.email, code);

    // Generate temporary 5-min verification token
    const tempToken = await this.tokenService.generateTempToken(user.id, user.email);

    return {
      requiresOtp: true,
      tempToken,
    };
  }

  /**
   * Verifies the OTP, updates its status, and issues the final session JWT
   */
  async verifyOtp(tempToken: string, code: string): Promise<{ accessToken: string; user: SafeUser }> {
    // 1. Verify the temporary JWT
    const decoded = await this.tokenService.verifyTempToken(tempToken);

    // 2. Fetch and check user status
    const user = await this.userRepository.findById(decoded.userId);
    if (!user) {
      throw new ApiError('User account not found.', 404);
    }

    if (user.isDisabled) {
      throw new ApiError('Your account has been disabled.', 403);
    }

    // 3. Verify OTP code against DB
    await this.otpService.verifyOtp(user.id, code);

    // 4. Verification successful, generate final access token
    const accessToken = await this.tokenService.generateAccessToken(user.id, user.email, user.role as any);

    return {
      accessToken,
      user: this.toSafeUser(user),
    };
  }

  /**
   * Resend a new OTP code if the user requests it during the temporary period
   */
  async resendOtp(tempToken: string): Promise<void> {
    const decoded = await this.tokenService.verifyTempToken(tempToken);

    const user = await this.userRepository.findById(decoded.userId);
    if (!user) {
      throw new ApiError('User account not found.', 404);
    }

    if (user.isDisabled) {
      throw new ApiError('Your account has been disabled.', 403);
    }

    // Generate new OTP
    const code = await this.otpService.generateAndSaveOtp(user.id);

    // Send code
    await this.emailService.sendOtpEmail(user.email, code);
  }

  /**
   * Helper to strip database password details before sending to clients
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
