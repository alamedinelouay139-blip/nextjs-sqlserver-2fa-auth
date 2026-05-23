import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'NextAuth - Secure Clean Portal',
  description: 'Enterprise Clean Architecture System with SQL Server Database and 2FA Email OTP Verification',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
