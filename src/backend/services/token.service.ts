import { signAccessToken, verifyAccessToken, signTempToken, verifyTempToken, JWTPayload, TempJWTPayload } from '../utils/jwt';
import { UserRole } from '../types/auth.types';

export class TokenService {
  /**
   * Generates a temporary token for the OTP stage
   */
  async generateTempToken(userId: string, email: string): Promise<string> {
    return signTempToken({
      userId,
      email,
      type: 'temp_otp',
    });
  }

  /**
   * Verifies the temporary token and extracts user details
   */
  async verifyTempToken(token: string): Promise<TempJWTPayload> {
    return verifyTempToken(token);
  }

  /**
   * Generates the final session JWT access token containing the role
   */
  async generateAccessToken(userId: string, email: string, role: UserRole): Promise<string> {
    return signAccessToken({
      userId,
      email,
      role,
      isTwoFactorVerified: true,
    });
  }

  /**
   * Verifies the final session access token
   */
  async verifyAccessToken(token: string): Promise<JWTPayload> {
    return verifyAccessToken(token);
  }
}
