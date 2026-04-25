import { useState, useEffect } from 'react';
import api from '../../api/axios';

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/users').then(res => setUsers(res.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers(users.filter(u => u.id !== id));
    } catch (err) { alert('Failed to delete user'); }
  };

  if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}><span className="gradient-text">Loading...</span></div>;

  const roleColors = { student: '#667eea', recruiter: '#f093fb', admin: '#43e97b' };

  return (
    <div style={{ padding: '24px 32px', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 className="animate-fade-in" style={{ fontSize: '24px', fontWeight: 800, marginBottom: '24px' }}>
        👥 <span className="gradient-text">Manage Users</span>
      </h1>

      <div className="glass-card animate-fade-in">
        <table className="data-table">
          <thead>
            <tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th>Action</th></tr>
          </thead>
          <tbody>
            {users.map((u, i) => (
              <tr key={i}>
                <td style={{ fontWeight: 600 }}>{u.name}</td>
                <td style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px' }}>{u.email}</td>
                <td>
                  <span style={{
                    padding: '3px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 700,
                    background: `${roleColors[u.role]}22`, color: roleColors[u.role],
                    textTransform: 'capitalize'
                  }}>{u.role}</span>
                </td>
                <td style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>
                  {new Date(u.created_at).toLocaleDateString()}
                </td>
                <td>
                  {u.role !== 'admin' && (
                    <button onClick={() => handleDelete(u.id)} className="btn-danger" style={{ padding: '4px 12px', fontSize: '11px' }}>
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
