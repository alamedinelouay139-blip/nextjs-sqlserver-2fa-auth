import Link from 'next/link';

export default function Home() {
  return (
    <div className="app-container">
      <div className="auth-card" style={{ maxWidth: '640px', textAlign: 'center' }}>
        <header className="auth-header" style={{ marginBottom: '24px' }}>
          <h1 style={{ fontSize: '36px', letterSpacing: '-0.025em' }}>NextAuth Clean Portal</h1>
          <p style={{ fontSize: '16px', color: 'var(--text-secondary)' }}>
            Next.js App Router Architecture • Microsoft SQL Server • 2FA OTP Authentication
          </p>
        </header>

        <div style={{ textAlign: 'left', margin: '24px 0', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)', padding: '24px 0' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: '700', marginBottom: '12px', color: 'var(--primary)' }}>
            Technical Architecture Features:
          </h3>
          <ul style={{ paddingLeft: '20px', color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.8' }}>
            <li><strong>Clean Architecture Layers:</strong> Independent route handlers calling isolated Controllers, Services, and Repositories.</li>
            <li><strong>Prisma & SQL Server:</strong> Full type safety backed by a Microsoft SQL Server database.</li>
            <li><strong>Double-Secret JWT Auth:</strong> Temporary session token validation for OTP step, and HTTP-only cookie JWT for finalized login.</li>
            <li><strong>Edge Route Guard:</strong> Next.js edge-middleware matching, role-based protection (USER vs ADMIN), and redirect shields.</li>
            <li><strong>OTP Brute Force Defenses:</strong> Verification attempt caps, 60s cooldown resends, and request limits.</li>
          </ul>
        </div>

        <div className="flex gap-4" style={{ justifyContent: 'center' }}>
          <Link href="/login" className="btn btn-primary" style={{ width: '180px' }}>
            Sign In
          </Link>
          <Link href="/register" className="btn btn-secondary" style={{ width: '180px' }}>
            Create Account
          </Link>
        </div>

        <p style={{ marginTop: '24px', fontSize: '12px', color: 'var(--text-muted)' }}>
          NextAuthProjectDB Seed Admin: admin@nextauth.com • Password123!
        </p>
      </div>
    </div>
  );
}
