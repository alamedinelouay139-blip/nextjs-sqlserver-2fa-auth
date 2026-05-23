'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
}

interface AdminUserList {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  isDisabled: boolean;
  createdAt: string;
}

export default function DashboardPage() {
  const router = useRouter();
  
  // States
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [adminUsers, setAdminUsers] = useState<AdminUserList[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Profile Update Form States
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Initial fetch
  useEffect(() => {
    fetchMe();
  }, []);

  const fetchMe = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/auth/me');
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to authenticate session.');
      }

      const user: User = data.data.user;
      setCurrentUser(user);
      setName(user.name);
      setEmail(user.email);

      // If user is admin, fetch the full user database
      if (user.role === 'ADMIN') {
        await fetchAdminUsers();
      }
    } catch (err: any) {
      setGlobalError(err.message || 'Session expired. Redirecting to login.');
      setTimeout(() => {
        router.push('/login');
      }, 1500);
    } finally {
      setLoading(false);
    }
  };

  const fetchAdminUsers = async () => {
    try {
      const res = await fetch('/api/admin/users');
      const data = await res.json();
      if (res.ok) {
        setAdminUsers(data.data.users);
      }
    } catch (err) {
      console.error('Failed to load user directories.', err);
    }
  };

  // Update profile handler (User & Admin)
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSuccess(null);
    setProfileError(null);
    setActionLoading(true);

    try {
      const body: Record<string, string> = {};
      if (name && name !== currentUser?.name) body.name = name;
      if (email && email !== currentUser?.email) body.email = email;
      if (password) body.password = password;

      if (Object.keys(body).length === 0) {
        throw new Error('No modifications were made.');
      }

      const res = await fetch('/api/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) {
        if (data.errors) {
          const firstErrorField = Object.keys(data.errors)[0];
          const firstErrorMessage = data.errors[firstErrorField][0];
          throw new Error(`${firstErrorMessage}`);
        }
        throw new Error(data.message || 'Profile update failed.');
      }

      setProfileSuccess('Profile settings successfully updated.');
      setPassword('');
      await fetchMe(); // Refresh current session view
    } catch (err: any) {
      setProfileError(err.message || 'Profile modification error.');
    } finally {
      setActionLoading(false);
    }
  };

  // Logout handler
  const handleLogout = async () => {
    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      if (res.ok) {
        router.push('/login');
      }
    } catch (err) {
      console.error('Failed to log out.', err);
    }
  };

  // Admin user management actions
  const handleToggleUserStatus = async (userId: string, currentStatus: boolean) => {
    if (userId === currentUser?.id) {
      alert('You cannot disable your own administrator account.');
      return;
    }

    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isDisabled: !currentStatus }),
      });

      if (res.ok) {
        await fetchAdminUsers();
      } else {
        const errorData = await res.json();
        alert(errorData.message || 'Failed to update user status.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleUserRole = async (userId: string, currentRole: 'USER' | 'ADMIN') => {
    if (userId === currentUser?.id) {
      alert('You cannot demote your own administrator privileges.');
      return;
    }

    const nextRole = currentRole === 'ADMIN' ? 'USER' : 'ADMIN';
    if (!confirm(`Are you sure you want to change this user's role to ${nextRole}?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: nextRole }),
      });

      if (res.ok) {
        await fetchAdminUsers();
      } else {
        const errorData = await res.json();
        alert(errorData.message || 'Failed to toggle user role.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (userId === currentUser?.id) {
      alert('You cannot delete your own administrator account.');
      return;
    }

    if (!confirm('Are you sure you want to permanently delete this user account? This action is irreversible.')) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        await fetchAdminUsers();
      } else {
        const errorData = await res.json();
        alert(errorData.message || 'Failed to delete user.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Rendering Loader States
  if (loading) {
    return (
      <div className="app-container">
        <div className="auth-card" style={{ maxWidth: '300px' }}>
          <p className="text-center">Synchronizing security session...</p>
        </div>
      </div>
    );
  }

  if (globalError) {
    return (
      <div className="app-container">
        <div className="auth-card" style={{ maxWidth: '360px' }}>
          <div className="alert alert-error">{globalError}</div>
        </div>
      </div>
    );
  }

  // Admin stats calculations
  const totalUsers = adminUsers.length;
  const adminCount = adminUsers.filter((u) => u.role === 'ADMIN').length;
  const activeCount = adminUsers.filter((u) => !u.isDisabled).length;
  const disabledCount = adminUsers.filter((u) => u.isDisabled).length;

  return (
    <div className="dashboard-container">
      {/* Header */}
      <header className="dashboard-header">
        <div>
          <h1>User Console</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
            Welcome back, <strong style={{ color: 'var(--text-primary)' }}>{currentUser?.name}</strong>
          </p>
        </div>
        <button className="btn btn-secondary" onClick={handleLogout} style={{ width: 'auto' }}>
          Log Out
        </button>
      </header>

      {/* Main Grid */}
      <div className="dashboard-grid">
        
        {/* Left Side: Profile Summary & Forms */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Profile Card */}
          <div className="profile-card">
            <h2 className="card-title">User Account</h2>
            <div className="profile-details">
              <div className="detail-row">
                <span className="detail-label">Name</span>
                <span className="detail-value">{currentUser?.name}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Email</span>
                <span className="detail-value">{currentUser?.email}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Security Role</span>
                <span className={`badge ${currentUser?.role === 'ADMIN' ? 'badge-admin' : 'badge-user'}`}>
                  {currentUser?.role}
                </span>
              </div>
            </div>
          </div>

          {/* User Profile Modification Form */}
          <div className="profile-card">
            <h2 className="card-title">Profile Settings</h2>
            
            {profileSuccess && <div className="alert alert-success">{profileSuccess}</div>}
            {profileError && <div className="alert alert-error">{profileError}</div>}

            <form onSubmit={handleUpdateProfile}>
              <div className="form-group">
                <label className="form-label" htmlFor="profile-name">Full Name</label>
                <input
                  id="profile-name"
                  className="form-input"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={actionLoading}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="profile-email">Email Address</label>
                <input
                  id="profile-email"
                  className="form-input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={actionLoading}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="profile-password">New Password (Optional)</label>
                <input
                  id="profile-password"
                  className="form-input"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={actionLoading}
                />
              </div>

              <button className="btn btn-primary mt-4" type="submit" disabled={actionLoading}>
                {actionLoading ? 'Saving...' : 'Update Settings'}
              </button>
            </form>
          </div>
        </aside>

        {/* Right Side: Admin management panels */}
        <main>
          {currentUser?.role === 'ADMIN' ? (
            <div>
              {/* Stats Counters */}
              <div className="stats-grid">
                <div className="stat-box">
                  <div className="stat-title">Total Accounts</div>
                  <div className="stat-value">{totalUsers}</div>
                </div>
                <div className="stat-box">
                  <div className="stat-title">Active Members</div>
                  <div className="stat-value" style={{ color: 'var(--success)' }}>{activeCount}</div>
                </div>
                <div className="stat-box">
                  <div className="stat-title">Disabled Members</div>
                  <div className="stat-value" style={{ color: 'var(--error)' }}>{disabledCount}</div>
                </div>
                <div className="stat-box">
                  <div className="stat-title">Administrators</div>
                  <div className="stat-value" style={{ color: 'var(--primary)' }}>{adminCount}</div>
                </div>
              </div>

              {/* User Directory Management Grid */}
              <div className="main-panel-card">
                <h2 className="card-title" style={{ borderBottom: 'none', marginBottom: '0px', paddingBottom: '0px' }}>
                  User Administration Panel
                </h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '16px' }}>
                  Review account entries, toggle disabling controls, promote roles, and perform account deletion.
                </p>

                <div className="table-container">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>User</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Account Status</th>
                        <th>Registered Date</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {adminUsers.map((user) => (
                        <tr key={user.id} style={{ opacity: user.isDisabled ? 0.6 : 1 }}>
                          <td>
                            <strong style={{ display: 'block', color: 'var(--text-primary)' }}>{user.name}</strong>
                            <small style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{user.id}</small>
                          </td>
                          <td>{user.email}</td>
                          <td>
                            <button
                              className={`badge ${user.role === 'ADMIN' ? 'badge-admin' : 'badge-user'}`}
                              onClick={() => handleToggleUserRole(user.id, user.role)}
                              title="Click to change role"
                              style={{ border: '1px solid transparent', cursor: 'pointer' }}
                            >
                              {user.role}
                            </button>
                          </td>
                          <td>
                            <span style={{ color: user.isDisabled ? 'var(--error)' : 'var(--success)' }}>
                              {user.isDisabled ? 'Disabled' : 'Active'}
                            </span>
                          </td>
                          <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                          <td>
                            <div className="table-actions">
                              <button
                                className="btn-xs btn-xs-secondary"
                                onClick={() => handleToggleUserStatus(user.id, user.isDisabled)}
                              >
                                {user.isDisabled ? 'Enable' : 'Disable'}
                              </button>
                              <button
                                className="btn-xs btn-xs-danger"
                                onClick={() => handleDeleteUser(user.id)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            // Standard User Welcome Dashboard Panel
            <div className="main-panel-card" style={{ minHeight: '320px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
              <div style={{ textAlign: 'center' }}>
                <h2 style={{ fontSize: '28px', color: 'var(--primary)', marginBottom: '12px', fontFamily: 'var(--font-display)' }}>Welcome to NextAuth</h2>
                <p style={{ color: 'var(--text-secondary)', maxWidth: '480px', margin: '0 auto 20px', lineHeight: '1.6' }}>
                  Your secure 2-Factor verified session is active. From this console, you can view your verified credentials and edit your profile settings.
                </p>
                <div style={{ padding: '24px', backgroundColor: 'var(--bg-secondary)', borderRadius: '12px', border: '1px solid var(--border-color)', display: 'inline-block' }}>
                  <p style={{ fontSize: '14px', color: 'var(--success)', fontWeight: 'bold' }}>✓ Two-Factor Authorization (2FA) Verified</p>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>Session Secure Cookie: httpOnly, SameSite=Lax</p>
                </div>
              </div>
            </div>
          )}
        </main>

      </div>
    </div>
  );
}
