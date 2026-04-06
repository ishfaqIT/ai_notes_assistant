import { useState, useEffect } from 'react';
import API from '../services/api';

function AdminDashboard() {
  const [stats, setStats] = useState({ totalUsers: 0, totalNotes: 0, apiUsage: 0 });
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      const statsRes = await API.get('/admin/stats');
      setStats(statsRes.data);
      
      const usersRes = await API.get('/admin/users');
      setUsers(usersRes.data);
      
      const logsRes = await API.get('/admin/logs');
      setLogs(logsRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const deleteUser = async (id) => {
    if(!window.confirm('Are you sure you want to delete this user? All their notes and logs will be lost.')) return;
    try {
      await API.delete(`/admin/users/${id}`);
      fetchAdminData();
    } catch (err) {
      alert('Error deleting user');
    }
  };

  return (
    <div className="animate-fade-in container">
      <h2 style={{ marginBottom: '2rem' }}>Admin Dashboard</h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem', marginBottom: '3rem' }}>
        <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
          <h3 style={{ color: 'var(--text-secondary)' }}>Total Users</h3>
          <p style={{ fontSize: '3rem', fontWeight: 'bold', margin: '0.5rem 0 0', color: 'var(--primary)' }}>{stats.totalUsers}</p>
        </div>
        <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
          <h3 style={{ color: 'var(--text-secondary)' }}>Generated Notes</h3>
          <p style={{ fontSize: '3rem', fontWeight: 'bold', margin: '0.5rem 0 0', color: 'var(--secondary)' }}>{stats.totalNotes}</p>
        </div>
        <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
          <h3 style={{ color: 'var(--text-secondary)' }}>API Calls</h3>
          <p style={{ fontSize: '3rem', fontWeight: 'bold', margin: '0.5rem 0 0', color: '#10b981' }}>{stats.apiUsage}</p>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Recent Users</h3>
        <div style={{ maxHeight: '400px', overflowY: 'auto', paddingRight: '0.5rem' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--glass-border)' }}>
                <th style={{ padding: '1rem' }}>Name</th>
                <th style={{ padding: '1rem' }}>Email</th>
                <th style={{ padding: '1rem' }}>Role</th>
                <th style={{ padding: '1rem' }}>Usage</th>
                <th style={{ padding: '1rem' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                  <td style={{ padding: '1rem' }}>{u.name}</td>
                  <td style={{ padding: '1rem' }}>{u.email}</td>
                  <td style={{ padding: '1rem' }}>{u.role}</td>
                  <td style={{ padding: '1rem' }}>{u.usage_count}</td>
                  <td style={{ padding: '1rem' }}>
                      <button 
                          onClick={() => deleteUser(u.id)} 
                          className="btn btn-outline" 
                          style={{ padding: '0.2rem 0.6rem', fontSize: '0.75rem', borderColor: '#ef4444', color: '#ef4444' }}
                          disabled={u.role === 'admin'}
                      >
                          Delete
                      </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '2rem', marginBottom: '20px' }}>
        <h3 style={{ marginBottom: '1rem' }}>Recent API Activity</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '300px', overflowY: 'auto', paddingRight: '0.5rem' }}>
          {logs.map(log => (
            <div key={log.id} style={{ padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: '8px' }}>
              <span style={{ fontWeight: 'bold', color: 'var(--primary)' }}>{log.email}</span> 
              {' performed '} 
              <span style={{ color: 'var(--secondary)' }}>{log.action}</span>
              <span style={{ color: 'var(--text-secondary)', marginLeft: '1rem', fontSize: '0.8rem' }}>{new Date(log.created_at).toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

export default AdminDashboard;
