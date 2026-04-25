import { useState, useEffect } from 'react';
import api from '../../api/axios';

export default function Leaderboard() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/students/leaderboard').then(res => setData(res.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}><span className="gradient-text">Loading...</span></div>;

  const medals = ['🥇', '🥈', '🥉'];

  return (
    <div style={{ padding: '24px 32px', maxWidth: '1000px', margin: '0 auto' }}>
      <h1 className="animate-fade-in" style={{ fontSize: '24px', fontWeight: 800, marginBottom: '24px' }}>
        🏆 <span className="gradient-text">Student Leaderboard</span>
      </h1>

      {/* Top 3 Podium */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '24px' }}>
        {data.slice(0, 3).map((student, i) => (
          <div key={i} className="glass-card animate-fade-in" style={{
            textAlign: 'center', animationDelay: `${i * 0.1}s`,
            border: i === 0 ? '1px solid rgba(250,204,21,0.3)' : 'default',
            transform: i === 0 ? 'scale(1.05)' : 'none'
          }}>
            <div style={{ fontSize: '40px', marginBottom: '8px' }}>{medals[i]}</div>
            <div style={{ fontSize: '16px', fontWeight: 700 }}>{student.name}</div>
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginBottom: '8px' }}>{student.branch}</div>
            <div style={{ fontSize: '28px', fontWeight: 800, color: '#facc15' }}>{Number(student.total_score || 0).toFixed(0)}</div>
            <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)' }}>Total Score</div>
            <div style={{ marginTop: '8px', fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>CGPA: {student.cgpa}</div>
          </div>
        ))}
      </div>

      {/* Full Table */}
      <div className="glass-card animate-fade-in">
        <table className="data-table">
          <thead>
            <tr>
              <th>Rank</th><th>Name</th><th>Branch</th><th>CGPA</th>
              <th>Aptitude</th><th>Coding</th><th>Interview</th><th>Total</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            {data.map((s, i) => (
              <tr key={i}>
                <td style={{ fontWeight: 800, color: i < 3 ? '#facc15' : 'inherit' }}>#{s.rank}</td>
                <td style={{ fontWeight: 600 }}>{s.name}</td>
                <td style={{ color: 'rgba(255,255,255,0.5)' }}>{s.branch}</td>
                <td>{s.cgpa}</td>
                <td>{s.aptitude_score || 0}</td>
                <td>{s.coding_score || 0}</td>
                <td>{s.interview_score || 0}</td>
                <td style={{ fontWeight: 700, color: '#667eea' }}>{Number(s.total_score || 0).toFixed(0)}</td>
                <td><span className={`badge badge-${s.placement_status === 'Placed' ? 'accepted' : 'pending'}`}>{s.placement_status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
