import { useState, useEffect } from 'react';
import api from '../../api/axios';

export default function MatchedStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/students/all').then(res => setStudents(res.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}><span className="gradient-text">Loading...</span></div>;

  return (
    <div style={{ padding: '24px 32px', maxWidth: '1400px', margin: '0 auto' }}>
      <h1 className="animate-fade-in" style={{ fontSize: '24px', fontWeight: 800, marginBottom: '24px' }}>
        👥 <span className="gradient-text">Student Database</span>
      </h1>

      <div className="glass-card animate-fade-in">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th><th>Branch</th><th>CGPA</th><th>Skills</th>
              <th>DSA</th><th>Aptitude</th><th>Total Score</th><th>Status</th><th>Risk</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s, i) => (
              <tr key={i}>
                <td style={{ fontWeight: 600 }}>{s.name}</td>
                <td style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>{s.branch}</td>
                <td style={{ fontWeight: 600 }}>{s.cgpa}</td>
                <td>
                  <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                    {s.skills?.split(',').slice(0, 3).map((sk, j) => (
                      <span key={j} style={{
                        padding: '2px 6px', borderRadius: '4px', fontSize: '9px', fontWeight: 600,
                        background: 'rgba(167,139,250,0.12)', color: '#a78bfa'
                      }}>{sk.trim()}</span>
                    ))}
                  </div>
                </td>
                <td>{s.dsa_marks}</td>
                <td>{s.aptitude_score || 0}</td>
                <td style={{ fontWeight: 700, color: '#667eea' }}>{Number(s.total_score || 0).toFixed(0)}</td>
                <td><span className={`badge badge-${s.placement_status === 'Placed' ? 'accepted' : 'pending'}`}>{s.placement_status}</span></td>
                <td><span className={`badge badge-risk-${s.risk_level?.split(' ')[0].toLowerCase()}`}>{s.risk_level}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
