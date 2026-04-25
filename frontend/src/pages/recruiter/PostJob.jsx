import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

export default function PostJob() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', package_lpa: '', min_cgpa: '', required_skills: '',
    job_role: '', job_description: '', location: '', experience_level: 'Entry Level', 
    benefits: '', hiring_status: 'Active', last_date: ''
  });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        package_lpa: parseFloat(form.package_lpa),
        min_cgpa: parseFloat(form.min_cgpa) || 0
      };
      await api.post('/companies', payload);
      setMessage('✅ Job posted successfully!');
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (err) {
      setMessage(`❌ ${err.response?.data?.message || 'Failed to post job'}`);
    } finally { setLoading(false); }
  };

  return (
    <div style={{ padding: '24px 32px', maxWidth: '700px', margin: '0 auto' }}>
      <h1 className="animate-fade-in" style={{ fontSize: '24px', fontWeight: 800, marginBottom: '24px' }}>
        📝 <span className="gradient-text">Post a Job</span>
      </h1>

      {message && (
        <div className="animate-fade-in" style={{
          padding: '12px 16px', borderRadius: '10px', marginBottom: '16px', fontSize: '13px',
          background: message.startsWith('✅') ? 'rgba(67,233,123,0.1)' : 'rgba(245,87,108,0.1)',
          color: message.startsWith('✅') ? '#43e97b' : '#f5576c'
        }}>{message}</div>
      )}

      <form onSubmit={handleSubmit} className="glass-card animate-fade-in">
        {[
          { label: 'Company Name', key: 'name', type: 'text', placeholder: 'e.g., Google' },
          { label: 'Job Role', key: 'job_role', type: 'text', placeholder: 'e.g., Software Engineer' },
          { label: 'Package (LPA)', key: 'package_lpa', type: 'number', placeholder: 'e.g., 25' },
          { label: 'Minimum CGPA', key: 'min_cgpa', type: 'number', placeholder: 'e.g., 7.5', step: '0.1' },
          { label: 'Location', key: 'location', type: 'text', placeholder: 'e.g., Bangalore, India' },
          { label: 'Required Skills (comma-separated)', key: 'required_skills', type: 'text', placeholder: 'Python,React,DSA' },
          { label: 'Benefits (comma-separated)', key: 'benefits', type: 'text', placeholder: 'Health Insurance,Stock Options,Free Meals' },
          { label: 'Last Date to Apply', key: 'last_date', type: 'date' },
        ].map(({ label, key, type, placeholder, step }) => (
          <div key={key} style={{ marginBottom: '16px' }}>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.5)', marginBottom: '6px', display: 'block' }}>{label}</label>
            <input type={type} className="input-field" placeholder={placeholder} step={step}
              value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })}
              required={['name', 'package_lpa'].includes(key)} />
          </div>
        ))}

        <div style={{ marginBottom: '16px' }}>
          <label style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.5)', marginBottom: '6px', display: 'block' }}>Experience Level</label>
          <select className="input-field"
            value={form.experience_level} onChange={e => setForm({ ...form, experience_level: e.target.value })}>
            <option value="Entry Level">Entry Level</option>
            <option value="Mid Level">Mid Level</option>
            <option value="Mid-Senior Level">Mid-Senior Level</option>
            <option value="Senior Level">Senior Level</option>
          </select>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.5)', marginBottom: '6px', display: 'block' }}>Job Description</label>
          <textarea className="input-field" rows={4} placeholder="Describe the role, responsibilities, and requirements..."
            value={form.job_description} onChange={e => setForm({ ...form, job_description: e.target.value })} />
        </div>

        <button type="submit" className="btn-primary" disabled={loading}
          style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: '15px' }}>
          {loading ? 'Posting...' : '🚀 Post Job'}
        </button>
      </form>
    </div>
  );
}
