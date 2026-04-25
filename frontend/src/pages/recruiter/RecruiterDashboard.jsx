import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

export default function RecruiterDashboard() {
  const { user } = useAuth();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/companies').then(res => {
      setCompanies(res.data.filter(c => c.created_by === user.id || true));
    }).catch(console.error).finally(() => setLoading(false));
  }, [user]);

  if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}><span className="gradient-text">Loading...</span></div>;

  return (
    <div style={{ padding: '24px 32px', maxWidth: '1400px', margin: '0 auto' }}>
      <div className="animate-fade-in" style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 800 }}>
          Welcome, <span className="gradient-text">{user?.name}</span> 👋
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px', marginTop: '4px' }}>Recruiter Dashboard</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '32px' }}>
        {[
          { label: 'Total Listings', value: companies.length, icon: '🏢', color: '#667eea' },
          { label: 'Active', value: companies.filter(c => c.hiring_status === 'Active').length, icon: '✅', color: '#43e97b' },
          { label: 'Total Applicants', value: '—', icon: '👥', color: '#f093fb' },
        ].map((stat, i) => (
          <div key={i} className="stat-card animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '11px', fontWeight: 600, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', marginBottom: '8px' }}>{stat.label}</div>
                <div style={{ fontSize: '28px', fontWeight: 800, color: stat.color }}>{stat.value}</div>
              </div>
              <span style={{ fontSize: '28px' }}>{stat.icon}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="glass-card animate-fade-in">
        <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px' }}>📋 Your Job Listings</h3>
        <table className="data-table">
          <thead>
            <tr><th>Company</th><th>Role</th><th>Package</th><th>Status</th><th>Min CGPA</th></tr>
          </thead>
          <tbody>
            {companies.map((c, i) => (
              <tr key={i}>
                <td style={{ fontWeight: 600 }}>{c.name}</td>
                <td>{c.job_role}</td>
                <td style={{ color: '#43e97b', fontWeight: 700 }}>{c.package_lpa} LPA</td>
                <td><span className={`badge badge-${c.hiring_status === 'Active' ? 'active' : 'rejected'}`}>{c.hiring_status}</span></td>
                <td>{c.min_cgpa}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
