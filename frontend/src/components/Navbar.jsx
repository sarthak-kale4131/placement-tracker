import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  const navLinks = {
    student: [
      { to: '/dashboard', label: '📊 Dashboard' },
      { to: '/companies', label: '🏢 Companies' },
      { to: '/applications', label: '📋 Applications' },
      { to: '/leaderboard', label: '🏆 Leaderboard' },
      { to: '/stories', label: '📝 Stories' },
    ],
    recruiter: [
      { to: '/dashboard', label: '📊 Dashboard' },
      { to: '/post-job', label: '📝 Post Job' },
      { to: '/applications-received', label: '📥 Applications' },
      { to: '/students', label: '👥 Students' },
    ],
    admin: [
      { to: '/dashboard', label: '📊 Analytics' },
      { to: '/at-risk', label: '🚨 At Risk' },
      { to: '/manage-users', label: '👥 Users' },
      { to: '/companies', label: '🏢 Companies' },
      { to: '/stories', label: '📝 Stories' },
    ]
  };

  const links = navLinks[user?.role] || [];

  return (
    <nav style={{
      background: 'rgba(10, 10, 30, 0.8)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(255,255,255,0.06)',
      padding: '0 24px',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      height: '64px'
    }}>
      <Link to="/dashboard" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{ fontSize: '24px' }}>🎓</span>
        <span className="gradient-text" style={{ fontSize: '18px', fontWeight: 800, letterSpacing: '-0.5px' }}>
          PlaceTrack
        </span>
      </Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
        {links.map(link => (
          <Link key={link.to} to={link.to} style={{
            textDecoration: 'none', color: 'rgba(255,255,255,0.6)', fontSize: '13px', fontWeight: 500,
            padding: '8px 14px', borderRadius: '10px', transition: 'all 0.2s'
          }}
          onMouseOver={e => { e.target.style.color = '#fff'; e.target.style.background = 'rgba(255,255,255,0.06)'; }}
          onMouseOut={e => { e.target.style.color = 'rgba(255,255,255,0.6)'; e.target.style.background = 'transparent'; }}
          >
            {link.label}
          </Link>
        ))}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            width: '32px', height: '32px', borderRadius: '50%', background: 'var(--gradient-primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 700
          }}>
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <div style={{ fontSize: '13px', fontWeight: 600 }}>{user?.name}</div>
            <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)', textTransform: 'capitalize' }}>{user?.role}</div>
          </div>
        </div>
        <button onClick={handleLogout} style={{
          background: 'rgba(245, 87, 108, 0.1)', border: '1px solid rgba(245, 87, 108, 0.2)',
          color: '#f5576c', padding: '6px 14px', borderRadius: '8px', fontSize: '12px',
          fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s'
        }}>Logout</button>
      </div>
    </nav>
  );
}
