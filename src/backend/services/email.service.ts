import nodemailer from 'nodemailer';

export class EmailService {
  private transporter: nodemailer.Transporter | null = null;

  constructor() {
    const host = process.env.EMAIL_HOST;
    const port = parseInt(process.env.EMAIL_PORT || '587');
    const user = process.env.EMAIL_USER;
    const pass = process.env.EMAIL_PASS;

    // Initialize SMTP if config is present and not empty
    if (host && host.trim() !== '' && user && user.trim() !== '' && pass && pass.trim() !== '') {
      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
      });
    }
  }

  /**
   * Send the 2FA OTP code to the user's email
   */
  async sendOtpEmail(to: string, otp: string): Promise<void> {
    const from = process.env.EMAIL_FROM || 'no-reply@nextauth.com';
    const subject = 'Your 2FA Verification Code';
    const text = `Your login verification code is: ${otp}. It will expire in 5 minutes.`;
    const html = `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 30px; color: #333; max-width: 500px; margin: auto; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">
        <div style="text-align: center; margin-bottom: 24px;">
          <h2 style="color: #4f46e5; margin: 0; font-size: 24px; font-weight: 700;">Security Verification</h2>
        </div>
        <p style="font-size: 16px; line-height: 1.5; color: #4a5568;">You requested a login code to access your account. Please use the following 6-digit verification code:</p>
        <div style="background-color: #f8fafc; font-size: 36px; font-weight: 800; letter-spacing: 6px; text-align: center; padding: 18px; margin: 24px 0; border-radius: 8px; color: #1e1b4b; border: 1px solid #e2e8f0;">
          ${otp}
        </div>
        <p style="font-size: 14px; line-height: 1.5; color: #718096; margin-bottom: 24px;">This code is valid for <strong>5 minutes</strong>. For security, do not share this code with anyone.</p>
        <div style="border-top: 1px solid #edf2f7; padding-top: 20px; font-size: 12px; color: #a0aec0; text-align: center;">
          <p style="margin: 0;">If you did not request this code, you can safely ignore this email.</p>
        </div>
      </div>
    `;

    if (this.transporter) {
      await this.transporter.sendMail({
        from,
        to,
        subject,
        text,
        html,
      });
    } else {
      console.log('\n==================================================');
      console.log(`📨  [DEV EMAIL SIMULATION] Sending OTP to: ${to}`);
      console.log(`🔑  [DEV EMAIL SIMULATION] Verification Code: ${otp}`);
      console.log('==================================================\n');
    }
  }
}
