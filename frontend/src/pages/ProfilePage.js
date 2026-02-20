import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

const ProfilePage = () => {
  const { user } = useAuth();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.currentPassword) errs.currentPassword = 'Required';
    if (!form.newPassword) errs.newPassword = 'Required';
    else if (form.newPassword.length < 6) errs.newPassword = 'At least 6 characters';
    else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(form.newPassword))
      errs.newPassword = 'Must contain uppercase, lowercase, and number';
    if (form.newPassword !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await authAPI.changePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      toast.success('Password changed successfully! 🔐');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 640 }}>
      <div className="page-header">
        <h1>👤 My Profile</h1>
      </div>

      {/* User Info Card */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{
            width: 64, height: 64, borderRadius: '50%',
            background: 'linear-gradient(135deg, #6366f1, #818cf8)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: 28, color: 'white', flexShrink: 0,
          }}>
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 700 }}>{user?.name}</h2>
            <p style={{ color: '#94a3b8', marginTop: 4 }}>{user?.email}</p>
            <div style={{ marginTop: 8 }}>
              <span className={`badge badge-${user?.role}`}>{user?.role}</span>
            </div>
          </div>
        </div>

        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16,
          marginTop: 24, paddingTop: 20, borderTop: '1px solid #334155'
        }}>
          <div>
            <p style={{ color: '#94a3b8', fontSize: 12, marginBottom: 4 }}>MEMBER SINCE</p>
            <p style={{ fontWeight: 500 }}>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '—'}</p>
          </div>
          <div>
            <p style={{ color: '#94a3b8', fontSize: 12, marginBottom: 4 }}>LAST LOGIN</p>
            <p style={{ fontWeight: 500 }}>{user?.lastLogin ? new Date(user.lastLogin).toLocaleString() : '—'}</p>
          </div>
          <div>
            <p style={{ color: '#94a3b8', fontSize: 12, marginBottom: 4 }}>ACCOUNT STATUS</p>
            <span className="badge" style={{ background: 'rgba(34,197,94,0.15)', color: '#4ade80', border: '1px solid rgba(34,197,94,0.3)' }}>
              ✅ Active
            </span>
          </div>
          <div>
            <p style={{ color: '#94a3b8', fontSize: 12, marginBottom: 4 }}>USER ID</p>
            <p style={{ fontWeight: 500, fontSize: 12, color: '#94a3b8', fontFamily: 'monospace' }}>
              {user?._id?.slice(-8)}
            </p>
          </div>
        </div>
      </div>

      {/* Change Password */}
      <div className="card">
        <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 20 }}>🔐 Change Password</h2>
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label">Current Password</label>
            <input
              type="password"
              className={`form-input ${errors.currentPassword ? 'error' : ''}`}
              placeholder="Enter current password"
              value={form.currentPassword}
              onChange={e => setForm({ ...form, currentPassword: e.target.value })}
            />
            {errors.currentPassword && <p className="form-error">{errors.currentPassword}</p>}
          </div>
          <div className="form-group">
            <label className="form-label">New Password</label>
            <input
              type="password"
              className={`form-input ${errors.newPassword ? 'error' : ''}`}
              placeholder="Min 6 chars, upper + lower + number"
              value={form.newPassword}
              onChange={e => setForm({ ...form, newPassword: e.target.value })}
            />
            {errors.newPassword && <p className="form-error">{errors.newPassword}</p>}
          </div>
          <div className="form-group">
            <label className="form-label">Confirm New Password</label>
            <input
              type="password"
              className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
              placeholder="Repeat new password"
              value={form.confirmPassword}
              onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
            />
            {errors.confirmPassword && <p className="form-error">{errors.confirmPassword}</p>}
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? '⏳ Updating...' : '🔐 Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
