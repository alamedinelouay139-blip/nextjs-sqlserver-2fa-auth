import { prisma } from '@/lib/prisma';
import { Otp } from '@prisma/client';

export class OtpRepository {
  /**
   * Create a new OTP record
   */
  async create(data: { userId: string; code: string; expiresAt: Date }): Promise<Otp> {
    return prisma.otp.create({
      data: {
        userId: data.userId,
        code: data.code,
        expiresAt: data.expiresAt,
        used: false,
        attempts: 0,
      },
    });
  }

  /**
   * Find the latest unused OTP code for a user
   */
  async findLatestByUserId(userId: string): Promise<Otp | null> {
    return prisma.otp.findFirst({
      where: {
        userId,
        used: false,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  /**
   * Mark all unused OTPs of a user as used (invalidate them)
   */
  async invalidateAllForUser(userId: string): Promise<void> {
    await prisma.otp.updateMany({
      where: {
        userId,
        used: false,
      },
      data: {
        used: true,
      },
    });
  }

  /**
   * Increment attempts counter for a specific OTP
   */
  async incrementAttempts(id: string): Promise<Otp> {
    return prisma.otp.update({
      where: { id },
      data: {
        attempts: {
          increment: 1,
        },
      },
    });
  }

  /**
   * Mark a specific OTP as used
   */
  async markUsed(id: string): Promise<Otp> {
    return prisma.otp.update({
      where: { id },
      data: {
        used: true,
      },
    });
  }

  /**
   * Count OTPs generated for a user in the last 10 minutes (anti-spam check)
   */
  async countInLast10Minutes(userId: string): Promise<number> {
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
    return prisma.otp.count({
      where: {
        userId,
        createdAt: {
          gte: tenMinutesAgo,
        },
      },
    });
  }
}
