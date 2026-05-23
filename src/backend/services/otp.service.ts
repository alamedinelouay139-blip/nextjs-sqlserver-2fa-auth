import { OtpRepository } from '../repositories/otp.repository';
import { generateOtp } from '../utils/generate-otp';
import { ApiError } from '../utils/api-error';

export class OtpService {
  private otpRepository = new OtpRepository();

  /**
   * Generate a new 2FA OTP, invalidate old ones, and perform anti-spam checks
   */
  async generateAndSaveOtp(userId: string): Promise<string> {
    const latestOtp = await this.otpRepository.findLatestByUserId(userId);

    // 1. Cooldown spam check: 60 seconds
    if (latestOtp) {
      const timeDiffMs = Date.now() - new Date(latestOtp.createdAt).getTime();
      if (timeDiffMs < 60 * 1000) {
        throw new ApiError('Please wait at least 60 seconds before requesting another verification code.', 429);
      }
    }

    // 2. Max volume check: 5 OTPs per 10 minutes
    const recentOtpCount = await this.otpRepository.countInLast10Minutes(userId);
    if (recentOtpCount >= 5) {
      throw new ApiError('Too many request attempts. Please try again in 10 minutes.', 429);
    }

    // 3. Invalidate old OTPs for this user
    await this.otpRepository.invalidateAllForUser(userId);

    // 4. Generate & Save
    const code = generateOtp();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes expiration

    await this.otpRepository.create({
      userId,
      code,
      expiresAt,
    });

    return code;
  }

  /**
   * Validate a user's inputted OTP code
   */
  async verifyOtp(userId: string, code: string): Promise<void> {
    const otp = await this.otpRepository.findLatestByUserId(userId);

    if (!otp) {
      throw new ApiError('No active verification code found. Please request a new code.', 400);
    }

    // Check attempts limit
    if (otp.attempts >= 3) {
      await this.otpRepository.markUsed(otp.id);
      throw new ApiError('Maximum attempts exceeded. This verification code is no longer valid. Please request a new one.', 400);
    }

    // Check expiration
    if (new Date() > new Date(otp.expiresAt)) {
      await this.otpRepository.markUsed(otp.id);
      throw new ApiError('The verification code has expired. Please request a new one.', 400);
    }

    // Check matching code
    if (otp.code !== code) {
      const updatedOtp = await this.otpRepository.incrementAttempts(otp.id);
      const remaining = 3 - updatedOtp.attempts;

      if (remaining <= 0) {
        await this.otpRepository.markUsed(otp.id);
        throw new ApiError('Incorrect code. Maximum attempts exceeded. Please request a new code.', 400);
      }

      throw new ApiError(`Incorrect verification code. You have ${remaining} attempt(s) remaining.`, 400);
    }

    // Successful validation - mark OTP as used
    await this.otpRepository.markUsed(otp.id);
  }
}
