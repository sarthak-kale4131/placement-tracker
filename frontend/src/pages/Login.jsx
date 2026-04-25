import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, user } = useAuth();
  const navigate = useNavigate();

  // Redirect already-logged-in users to dashboard
  useEffect(() => {
    if (user) navigate('/dashboard', { replace: true });
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #0c0c1d 0%, #1a1a2e 50%, #16213e 100%)',
      padding: '20px'
    }}>
      <div className="animate-fade-in" style={{ width: '100%', maxWidth: '440px' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>🎓</div>
          <h1 className="gradient-text" style={{ fontSize: '28px', fontWeight: 800, marginBottom: '8px' }}>
            PlaceTrack
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px' }}>
            AI-Powered Student Placement Tracker
          </p>
        </div>

        {/* Login Card */}
        <div className="glass-card" style={{ padding: '32px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '24px', textAlign: 'center' }}>
            Welcome Back
          </h2>

          {error && (
            <div style={{
              background: 'rgba(245,87,108,0.1)', border: '1px solid rgba(245,87,108,0.2)',
              color: '#f5576c', padding: '10px 14px', borderRadius: '10px',
              fontSize: '13px', marginBottom: '16px', textAlign: 'center'
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.5)', marginBottom: '6px', display: 'block' }}>
                Email Address
              </label>
              <input
                type="email" className="input-field" placeholder="you@example.com"
                value={email} onChange={e => setEmail(e.target.value)} required
              />
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.5)', marginBottom: '6px', display: 'block' }}>
                Password
              </label>
              <input
                type="password" className="input-field" placeholder="••••••••"
                value={password} onChange={e => setPassword(e.target.value)} required
              />
            </div>

            <button type="submit" className="btn-primary" disabled={loading}
              style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: '15px' }}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div style={{ marginTop: '20px', textAlign: 'center' }}>
            <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '13px' }}>Don't have an account? </span>
            <Link to="/register" style={{ color: '#a78bfa', fontWeight: 600, fontSize: '13px', textDecoration: 'none' }}>
              Sign Up
            </Link>
          </div>

          {/* Demo credentials */}
          <div style={{
            marginTop: '24px', padding: '14px', background: 'rgba(102,126,234,0.08)',
            border: '1px solid rgba(102,126,234,0.15)', borderRadius: '10px'
          }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#667eea', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Demo Credentials
            </div>
            {[
              { label: 'Student', email: 'arjun@student.edu' },
              { label: 'Recruiter', email: 'deepak@google.com' },
              { label: 'Admin', email: 'admin@college.edu' },
            ].map(d => (
              <div key={d.email} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                fontSize: '11px', color: 'rgba(255,255,255,0.5)', padding: '3px 0'
              }}>
                <span style={{ fontWeight: 600 }}>{d.label}:</span>
                <button onClick={() => { setEmail(d.email); setPassword('password123'); }}
                  style={{
                    background: 'none', border: 'none', color: '#a78bfa',
                    cursor: 'pointer', fontSize: '11px', textDecoration: 'underline'
                  }}>
                  {d.email}
                </button>
              </div>
            ))}
            <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)', marginTop: '4px' }}>
              Password for all: password123
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
