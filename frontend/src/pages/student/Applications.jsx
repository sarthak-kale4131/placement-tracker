import { useState, useEffect } from 'react';
import api from '../../api/axios';

export default function Applications() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/applications/my').then(res => setApps(res.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}><span className="gradient-text">Loading...</span></div>;

  const statusColors = { Pending: '#facc15', Shortlisted: '#667eea', Accepted: '#43e97b', Rejected: '#f5576c' };

  return (
    <div style={{ padding: '24px 32px', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 className="animate-fade-in" style={{ fontSize: '24px', fontWeight: 800, marginBottom: '24px' }}>
        📋 <span className="gradient-text">My Applications</span>
      </h1>

      {apps.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '60px' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>📭</div>
          <p style={{ color: 'rgba(255,255,255,0.5)' }}>No applications yet. Start applying to companies!</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {apps.map((app, i) => (
            <div key={i} className="glass-card animate-fade-in" style={{
              animationDelay: `${i * 0.05}s`, display: 'flex', justifyContent: 'space-between', alignItems: 'center'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{
                  width: '48px', height: '48px', borderRadius: '12px', display: 'flex',
                  alignItems: 'center', justifyContent: 'center', fontSize: '20px',
                  background: `rgba(${app.status === 'Accepted' ? '67,233,123' : '102,126,234'}, 0.1)`
                }}>🏢</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '16px' }}>{app.company_name}</div>
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>{app.job_role} • {app.package_lpa} LPA</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)' }}>Match Score</div>
                  <div style={{ fontSize: '18px', fontWeight: 800, color: '#667eea' }}>{app.score}</div>
                </div>
                <span style={{
                  padding: '6px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: 700,
                  background: `${statusColors[app.status]}22`, color: statusColors[app.status],
                  border: `1px solid ${statusColors[app.status]}33`
                }}>{app.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
