import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { tasksAPI, usersAPI } from '../services/api';
import toast from 'react-hot-toast';

const StatCard = ({ icon, label, value, color }) => (
  <div className="stat-card">
    <div className="stat-icon" style={{ background: color + '22' }}>{icon}</div>
    <div className="stat-info">
      <h3 style={{ color }}>{value ?? '—'}</h3>
      <p>{label}</p>
    </div>
  </div>
);

const DashboardPage = () => {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [adminStats, setAdminStats] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tasksRes] = await Promise.all([
          tasksAPI.getAll({ limit: 5 }),
        ]);
        setRecentTasks(tasksRes.data.data || []);

        if (isAdmin) {
          const [taskStatsRes, userStatsRes] = await Promise.all([
            tasksAPI.getStats(),
            usersAPI.getStats(),
          ]);
          setStats(taskStatsRes.data.data);
          setAdminStats(userStatsRes.data.data);
        } else {
          const allTasksRes = await tasksAPI.getAll({ limit: 100 });
          const tasks = allTasksRes.data.data || [];
          setStats({
            totalTasks: tasks.length,
            byStatus: [
              { _id: 'pending', count: tasks.filter(t => t.status === 'pending').length },
              { _id: 'in-progress', count: tasks.filter(t => t.status === 'in-progress').length },
              { _id: 'completed', count: tasks.filter(t => t.status === 'completed').length },
            ],
          });
        }
      } catch (err) {
        console.error('Dashboard load error', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [isAdmin]);

  const getStatusCount = (status) =>
    stats?.byStatus?.find(s => s._id === status)?.count ?? 0;

  if (loading) return (
    <div className="container" style={{ textAlign: 'center', paddingTop: 80 }}>
      <div className="spinner" style={{ margin: '0 auto' }}></div>
      <p style={{ color: '#94a3b8', marginTop: 16 }}>Loading dashboard...</p>
    </div>
  );

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>👋 Welcome, {user?.name}!</h1>
          <p style={{ color: '#94a3b8', marginTop: 4 }}>
            {isAdmin ? '👑 Admin Dashboard — Full system overview' : '📋 Your personal task dashboard'}
          </p>
        </div>
        <Link to="/tasks" className="btn btn-primary">+ New Task</Link>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {isAdmin && (
          <>
            <StatCard icon="👥" label="Total Users" value={adminStats?.totalUsers} color="#6366f1" />
            <StatCard icon="✅" label="Total Tasks" value={adminStats?.totalTasks} color="#22c55e" />
          </>
        )}
        <StatCard icon="📋" label="Pending Tasks" value={getStatusCount('pending')} color="#f59e0b" />
        <StatCard icon="⚡" label="In Progress" value={getStatusCount('in-progress')} color="#3b82f6" />
        <StatCard icon="✅" label="Completed" value={getStatusCount('completed')} color="#22c55e" />
        {!isAdmin && <StatCard icon="📁" label="Total Tasks" value={stats?.totalTasks} color="#6366f1" />}
      </div>

      {/* Admin Recent Users */}
      {isAdmin && adminStats?.recentUsers?.length > 0 && (
        <div className="card" style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontSize: 16, fontWeight: 600 }}>🆕 Recent Users</h2>
            <Link to="/admin" style={{ fontSize: 13, color: '#a5b4fc', textDecoration: 'none' }}>View all →</Link>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {adminStats.recentUsers.map(u => (
                  <tr key={u._id}>
                    <td style={{ fontWeight: 500 }}>{u.name}</td>
                    <td style={{ color: '#94a3b8' }}>{u.email}</td>
                    <td><span className={`badge badge-${u.role}`}>{u.role}</span></td>
                    <td style={{ color: '#94a3b8', fontSize: 13 }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Recent Tasks */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ fontSize: 16, fontWeight: 600 }}>🕐 Recent Tasks</h2>
          <Link to="/tasks" style={{ fontSize: 13, color: '#a5b4fc', textDecoration: 'none' }}>View all →</Link>
        </div>
        {recentTasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <h3>No tasks yet</h3>
            <p>Create your first task to get started</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Status</th>
                  <th>Priority</th>
                  {isAdmin && <th>Owner</th>}
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {recentTasks.map(task => (
                  <tr key={task._id}>
                    <td style={{ fontWeight: 500, maxWidth: 250 }}>
                      <span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {task.title}
                      </span>
                    </td>
                    <td><span className={`badge badge-${task.status}`}>{task.status}</span></td>
                    <td><span className={`badge badge-${task.priority}`}>{task.priority}</span></td>
                    {isAdmin && <td style={{ color: '#94a3b8', fontSize: 13 }}>{task.owner?.name}</td>}
                    <td style={{ color: '#94a3b8', fontSize: 13 }}>{new Date(task.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
