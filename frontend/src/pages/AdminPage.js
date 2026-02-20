import React, { useState, useEffect, useCallback } from 'react';
import { usersAPI } from '../services/api';
import toast from 'react-hot-toast';

const AdminPage = () => {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ role: '', search: '', page: 1 });
  const [editUser, setEditUser] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [tab, setTab] = useState('users');

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page: filters.page, limit: 10 };
      if (filters.role) params.role = filters.role;
      if (filters.search) params.search = filters.search;
      const res = await usersAPI.getAll(params);
      setUsers(res.data.data || []);
      setPagination(res.data.pagination || {});
    } catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleRoleChange = async (userId, newRole) => {
    try {
      await usersAPI.update(userId, { role: newRole });
      toast.success('Role updated!');
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update role');
    }
  };

  const handleStatusToggle = async (user) => {
    try {
      await usersAPI.update(user._id, { isActive: !user.isActive });
      toast.success(`User ${user.isActive ? 'deactivated' : 'activated'}!`);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleDelete = async () => {
    try {
      await usersAPI.delete(deleteId);
      toast.success('User deleted 🗑️');
      setDeleteId(null);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user');
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>⚙️ Admin Panel</h1>
          <p style={{ color: '#94a3b8', marginTop: 4 }}>Manage users and system settings</p>
        </div>
      </div>

      <div className="tabs">
        <button className={`tab ${tab === 'users' ? 'active' : ''}`} onClick={() => setTab('users')}>
          👥 Users
        </button>
      </div>

      {/* Filters */}
      <div className="filters">
        <input
          className="form-input"
          placeholder="🔍 Search users..."
          style={{ minWidth: 200 }}
          value={filters.search}
          onChange={e => setFilters({ ...filters, search: e.target.value, page: 1 })}
        />
        <select
          className="form-select"
          value={filters.role}
          onChange={e => setFilters({ ...filters, role: e.target.value, page: 1 })}
        >
          <option value="">All Roles</option>
          <option value="user">👤 User</option>
          <option value="admin">👑 Admin</option>
        </select>
        {(filters.role || filters.search) && (
          <button className="btn btn-secondary btn-sm" onClick={() => setFilters({ role: '', search: '', page: 1 })}>
            Clear
          </button>
        )}
      </div>

      <div className="card">
        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <div className="spinner" style={{ margin: '0 auto' }}></div>
          </div>
        ) : users.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">👤</div>
            <h3>No users found</h3>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Last Login</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user._id}>
                    <td style={{ fontWeight: 500 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 32, height: 32, borderRadius: '50%',
                          background: `linear-gradient(135deg, ${user.role === 'admin' ? '#6366f1' : '#334155'}, ${user.role === 'admin' ? '#818cf8' : '#475569'})`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontWeight: 700, fontSize: 13, color: 'white', flexShrink: 0,
                        }}>
                          {user.name[0].toUpperCase()}
                        </div>
                        {user.name}
                      </div>
                    </td>
                    <td style={{ color: '#94a3b8', fontSize: 13 }}>{user.email}</td>
                    <td>
                      <select
                        className="form-select"
                        style={{ padding: '4px 8px', fontSize: 12, width: 'auto' }}
                        value={user.role}
                        onChange={e => handleRoleChange(user._id, e.target.value)}
                      >
                        <option value="user">👤 User</option>
                        <option value="admin">👑 Admin</option>
                      </select>
                    </td>
                    <td>
                      <button
                        className={`btn btn-sm ${user.isActive ? 'btn-success' : 'btn-danger'}`}
                        style={{ fontSize: 11, padding: '4px 10px' }}
                        onClick={() => handleStatusToggle(user)}
                      >
                        {user.isActive ? '✅ Active' : '❌ Inactive'}
                      </button>
                    </td>
                    <td style={{ fontSize: 12, color: '#94a3b8' }}>
                      {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'Never'}
                    </td>
                    <td style={{ fontSize: 12, color: '#94a3b8' }}>
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => setDeleteId(user._id)}
                      >🗑️</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div className="pagination">
            <button
              className="btn btn-secondary btn-sm"
              disabled={filters.page <= 1}
              onClick={() => setFilters(f => ({ ...f, page: f.page - 1 }))}
            >← Prev</button>
            <span style={{ color: '#94a3b8', fontSize: 14 }}>
              Page {pagination.page} of {pagination.totalPages} ({pagination.total} users)
            </span>
            <button
              className="btn btn-secondary btn-sm"
              disabled={filters.page >= pagination.totalPages}
              onClick={() => setFilters(f => ({ ...f, page: f.page + 1 }))}
            >Next →</button>
          </div>
        )}
      </div>

      {/* Delete Confirm */}
      {deleteId && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 400 }}>
            <div className="modal-header">
              <h2>🗑️ Delete User</h2>
              <button onClick={() => setDeleteId(null)} className="btn btn-secondary btn-sm btn-icon">✕</button>
            </div>
            <div className="modal-body">
              <p style={{ color: '#94a3b8' }}>
                Are you sure you want to delete this user? All their tasks will also be deleted. This cannot be undone.
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDeleteId(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete}>Delete User</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPage;
