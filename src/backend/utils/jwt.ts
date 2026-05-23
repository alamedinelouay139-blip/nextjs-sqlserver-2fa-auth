import * as jose from 'jose';

// Fetch secrets from environment variables
const JWT_SECRET = process.env.JWT_SECRET || 'fallback-default-access-secret-key-32-chars-long';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1d';

const JWT_TEMP_SECRET = process.env.JWT_TEMP_SECRET || 'fallback-default-temp-secret-key-32-chars-long';
const JWT_TEMP_EXPIRES_IN = process.env.JWT_TEMP_EXPIRES_IN || '5m';

// Encode secrets to Uint8Array for jose
const accessSecret = new TextEncoder().encode(JWT_SECRET);
const tempSecret = new TextEncoder().encode(JWT_TEMP_SECRET);

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
  isTwoFactorVerified: boolean;
}

export interface TempJWTPayload {
  userId: string;
  email: string;
  type: 'temp_otp';
}

/**
 * Sign a final access token for a fully verified session (User & 2FA complete)
 */
export async function signAccessToken(payload: JWTPayload): Promise<string> {
  return new jose.SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(JWT_EXPIRES_IN)
    .sign(accessSecret);
}

/**
 * Verify a final access token
 */
export async function verifyAccessToken(token: string): Promise<JWTPayload> {
  try {
    const { payload } = await jose.jwtVerify(token, accessSecret);
    return payload as unknown as JWTPayload;
  } catch (error) {
    throw new Error('Invalid or expired access token');
  }
}

/**
 * Sign a temporary token for the OTP verification phase
 */
export async function signTempToken(payload: TempJWTPayload): Promise<string> {
  return new jose.SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(JWT_TEMP_EXPIRES_IN)
    .sign(tempSecret);
}

/**
 * Verify a temporary token
 */
export async function verifyTempToken(token: string): Promise<TempJWTPayload> {
  try {
    const { payload } = await jose.jwtVerify(token, tempSecret);
    if (payload.type !== 'temp_otp') {
      throw new Error('Invalid token type');
    }
    return payload as unknown as TempJWTPayload;
  } catch (error) {
    throw new Error('Invalid or expired verification token');
  }
}
