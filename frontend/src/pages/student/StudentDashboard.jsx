import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profRes, recRes, appRes] = await Promise.all([
          api.get('/students/profile'),
          api.get('/recommendations'),
          api.get('/applications/my')
        ]);
        setProfile(profRes.data);
        setRecommendations(recRes.data.slice(0, 4));
        setApplications(appRes.data.slice(0, 5));
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchData();
  }, []);

  if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}><span className="gradient-text" style={{ fontSize: '18px' }}>Loading dashboard...</span></div>;

  const totalScore = profile ? (profile.cgpa * 10 + (profile.aptitude_score || 0) + (profile.coding_score || 0) + (profile.interview_score || 0)) : 0;
  const placementProb = Math.min(100, Math.round(totalScore / 3.8));

  return (
    <div style={{ padding: '24px 32px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Welcome Header */}
      <div className="animate-fade-in" style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 800 }}>
          Welcome back, <span className="gradient-text">{user?.name}</span> 👋
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px', marginTop: '4px' }}>
          Here's your placement overview
        </p>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '32px' }}>
        {[
          { label: 'CGPA', value: profile?.cgpa || '—', icon: '📊', color: '#667eea' },
          { label: 'Total Score', value: totalScore.toFixed(0), icon: '⚡', color: '#f093fb' },
          { label: 'Placement Chance', value: `${placementProb}%`, icon: '🎯', color: '#43e97b' },
          { label: 'Applications', value: applications.length, icon: '📋', color: '#facc15' },
        ].map((stat, i) => (
          <div key={i} className="stat-card animate-fade-in" style={{ animationDelay: `${i * 0.1}s` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <div>
                <div style={{ fontSize: '11px', fontWeight: 600, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>{stat.label}</div>
                <div style={{ fontSize: '28px', fontWeight: 800, color: stat.color }}>{stat.value}</div>
              </div>
              <div style={{ fontSize: '28px' }}>{stat.icon}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Skills */}
        <div className="glass-card animate-fade-in">
          <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px' }}>📈 Your Skills & Scores</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            {[
              { label: 'DSA', value: profile?.dsa_marks, max: 100 },
              { label: 'OS', value: profile?.os_marks, max: 100 },
              { label: 'DBMS', value: profile?.dbms_marks, max: 100 },
              { label: 'Aptitude', value: profile?.aptitude_score, max: 100 },
              { label: 'Coding', value: profile?.coding_score, max: 100 },
              { label: 'Interview', value: profile?.interview_score, max: 100 },
            ].map((skill, i) => (
              <div key={i}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                  <span style={{ color: 'rgba(255,255,255,0.6)' }}>{skill.label}</span>
                  <span style={{ fontWeight: 600 }}>{skill.value || 0}</span>
                </div>
                <div style={{ height: '6px', background: 'rgba(255,255,255,0.06)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{
                    height: '100%', borderRadius: '3px', transition: 'width 1s ease',
                    width: `${((skill.value || 0) / skill.max) * 100}%`,
                    background: (skill.value || 0) >= 80 ? 'var(--gradient-success)' : (skill.value || 0) >= 50 ? 'var(--gradient-primary)' : 'var(--gradient-danger)'
                  }} />
                </div>
              </div>
            ))}
          </div>
          {profile?.skills && (
            <div style={{ marginTop: '16px' }}>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginBottom: '8px' }}>Skills</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {profile.skills.split(',').map((s, i) => (
                  <span key={i} style={{
                    padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 600,
                    background: 'rgba(102,126,234,0.15)', color: '#a78bfa'
                  }}>{s.trim()}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Recommendations */}
        <div className="glass-card animate-fade-in">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 700 }}>🎯 Top Recommendations</h3>
            <Link to="/companies" style={{ color: '#a78bfa', fontSize: '12px', textDecoration: 'none' }}>View All →</Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {recommendations.map((rec, i) => (
              <div key={i} style={{
                padding: '12px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.04)', display: 'flex',
                justifyContent: 'space-between', alignItems: 'center'
              }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '14px' }}>{rec.name}</div>
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>
                    {rec.job_role} • {rec.package_lpa} LPA
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{
                    fontSize: '16px', fontWeight: 800,
                    color: rec.match_score >= 70 ? '#43e97b' : rec.match_score >= 40 ? '#facc15' : '#f5576c'
                  }}>{rec.match_score}%</div>
                  <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)' }}>match</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Applications */}
      <div className="glass-card animate-fade-in" style={{ marginTop: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700 }}>📋 Recent Applications</h3>
          <Link to="/applications" style={{ color: '#a78bfa', fontSize: '12px', textDecoration: 'none' }}>View All →</Link>
        </div>
        {applications.length === 0 ? (
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px' }}>No applications yet. Start applying!</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Company</th><th>Role</th><th>Package</th><th>Status</th><th>Score</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((app, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 600 }}>{app.company_name}</td>
                  <td>{app.job_role}</td>
                  <td>{app.package_lpa} LPA</td>
                  <td><span className={`badge badge-${app.status.toLowerCase()}`}>{app.status}</span></td>
                  <td style={{ fontWeight: 600 }}>{app.score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
