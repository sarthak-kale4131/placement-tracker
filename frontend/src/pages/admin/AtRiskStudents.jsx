import { useState, useEffect } from 'react';
import api from '../../api/axios';

export default function AtRiskStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/at-risk').then(res => setStudents(res.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}><span className="gradient-text">Loading...</span></div>;

  return (
    <div style={{ padding: '24px 32px', maxWidth: '1200px', margin: '0 auto' }}>
      <div className="animate-fade-in" style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 800 }}>🚨 <span style={{ color: '#f5576c' }}>At-Risk Students</span></h1>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px', marginTop: '4px' }}>
          Students who need immediate attention and mentoring
        </p>
      </div>

      {/* Alert Banner */}
      <div className="animate-fade-in" style={{
        padding: '16px 20px', borderRadius: '12px', marginBottom: '24px',
        background: 'rgba(245,87,108,0.08)', border: '1px solid rgba(245,87,108,0.2)',
        display: 'flex', alignItems: 'center', gap: '12px'
      }}>
        <span style={{ fontSize: '24px' }}>⚠️</span>
        <div>
          <div style={{ fontWeight: 700, color: '#f5576c', fontSize: '14px' }}>
            {students.length} student{students.length !== 1 ? 's' : ''} at high risk
          </div>
          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>
            Score threshold: below 150 (CGPA×10 + Aptitude + Coding + Interview)
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {students.map((s, i) => {
          const score = Number(s.total_score || 0);
          return (
            <div key={i} className="glass-card animate-fade-in" style={{
              animationDelay: `${i * 0.05}s`,
              borderColor: 'rgba(245,87,108,0.2)',
              background: 'rgba(245,87,108,0.03)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{
                    width: '48px', height: '48px', borderRadius: '12px',
                    background: 'rgba(245,87,108,0.15)', display: 'flex',
                    alignItems: 'center', justifyContent: 'center', fontSize: '20px'
                  }}>🚨</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '16px' }}>{s.name}</div>
                    <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>
                      {s.email} • {s.branch || 'N/A'}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)' }}>CGPA</div>
                    <div style={{ fontSize: '16px', fontWeight: 700, color: s.cgpa < 6 ? '#f5576c' : '#facc15' }}>{s.cgpa}</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)' }}>Aptitude</div>
                    <div style={{ fontSize: '16px', fontWeight: 700 }}>{s.aptitude_score || 0}</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)' }}>Coding</div>
                    <div style={{ fontSize: '16px', fontWeight: 700 }}>{s.coding_score || 0}</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)' }}>Total</div>
                    <div style={{ fontSize: '18px', fontWeight: 800, color: '#f5576c' }}>{score.toFixed(0)}</div>
                  </div>
                  <span className="badge badge-risk-high">High Risk</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
