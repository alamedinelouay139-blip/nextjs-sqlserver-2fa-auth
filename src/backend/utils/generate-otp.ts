import crypto from 'crypto';

/**
 * Generates a cryptographically secure 6-digit numeric OTP.
 */
export function generateOtp(): string {
  const code = crypto.randomInt(100000, 999999);
  return code.toString();
}
