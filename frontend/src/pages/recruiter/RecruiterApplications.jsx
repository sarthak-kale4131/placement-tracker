import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

export default function RecruiterApplications() {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  // Filters
  const [filters, setFilters] = useState({
    company_id: '',
    status: '',
    search: ''
  });

  useEffect(() => {
    const fetch = async () => {
      try {
        const [appRes, compRes] = await Promise.all([
          api.get('/applications/recruiter/all'),
          api.get('/companies')
        ]);
        setApplications(appRes.data);
        setCompanies(compRes.data.filter(c => c.created_by === user.id));
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, [user.id]);

  const handleFilterChange = async (e) => {
    const { name, value } = e.target;
    const newFilters = { ...filters, [name]: value };
    setFilters(newFilters);

    // Fetch filtered applications
    try {
      const params = {
        company_id: newFilters.company_id || undefined,
        status: newFilters.status || undefined,
        search: newFilters.search || undefined
      };
      Object.keys(params).forEach(k => params[k] === undefined && delete params[k]);
      const res = await api.get('/applications/recruiter/all', { params });
      setApplications(res.data);
    } catch (err) { console.error(err); }
  };

  const handleStatusUpdate = async (applicationId, newStatus) => {
    setUpdatingId(applicationId);
    try {
      await api.put(`/applications/${applicationId}/status`, { status: newStatus });
      // Refresh applications
      const res = await api.get('/applications/recruiter/all', { 
        params: filters.company_id || filters.status || filters.search ? filters : {} 
      });
      setApplications(res.data);
      setShowModal(false);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}><span className="gradient-text">Loading applications...</span></div>;

  const statuses = ['Pending', 'Shortlisted', 'Accepted', 'Rejected'];
  const statusColors = {
    'Pending': '#ffc107',
    'Shortlisted': '#667eea',
    'Accepted': '#43e97b',
    'Rejected': '#f5576c'
  };

  const filteredApps = applications.filter(app => {
    if (filters.company_id && app.company_id !== parseInt(filters.company_id)) return false;
    if (filters.status && app.status !== filters.status) return false;
    if (filters.search && !app.student_name.toLowerCase().includes(filters.search.toLowerCase()) && 
        !app.student_email.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  });

  return (
    <div style={{ padding: '24px 32px', maxWidth: '1400px', margin: '0 auto' }}>
      <div className="animate-fade-in" style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 800 }}>
          📋 <span className="gradient-text">Applications Received</span>
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px', marginTop: '4px' }}>
          Manage applications from students for your job postings
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px', marginBottom: '24px' }}>
        {[
          { label: 'Total Applications', value: applications.length, color: '#667eea' },
          { label: 'Pending', value: applications.filter(a => a.status === 'Pending').length, color: '#ffc107' },
          { label: 'Shortlisted', value: applications.filter(a => a.status === 'Shortlisted').length, color: '#667eea' },
          { label: 'Accepted', value: applications.filter(a => a.status === 'Accepted').length, color: '#43e97b' },
          { label: 'Rejected', value: applications.filter(a => a.status === 'Rejected').length, color: '#f5576c' }
        ].map((stat, i) => (
          <div key={i} style={{
            padding: '12px', borderRadius: '10px', background: 'rgba(255,255,255,0.02)',
            border: `1px solid rgba(255,255,255,0.06)`
          }}>
            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginBottom: '6px' }}>{stat.label}</div>
            <div style={{ fontSize: '20px', fontWeight: 800, color: stat.color }}>{stat.value}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="glass-card" style={{ marginBottom: '24px', padding: '16px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
          <input type="text" name="search" placeholder="Search by name or email..." value={filters.search}
            onChange={handleFilterChange} style={{
              background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
              color: 'rgba(255,255,255,0.8)', padding: '8px 12px', borderRadius: '6px', fontSize: '13px'
            }} />

          <select name="company_id" value={filters.company_id} onChange={handleFilterChange} style={{
            background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
            color: 'rgba(255,255,255,0.8)', padding: '8px 12px', borderRadius: '6px', fontSize: '13px'
          }}>
            <option value="">All Companies</option>
            {companies.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          <select name="status" value={filters.status} onChange={handleFilterChange} style={{
            background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
            color: 'rgba(255,255,255,0.8)', padding: '8px 12px', borderRadius: '6px', fontSize: '13px'
          }}>
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Shortlisted">Shortlisted</option>
            <option value="Accepted">Accepted</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Applications Table */}
      {filteredApps.length === 0 ? (
        <div style={{ padding: '40px', textAlign: 'center', color: 'rgba(255,255,255,0.4)' }}>
          No applications found
        </div>
      ) : (
        <div className="glass-card" style={{ overflowX: 'auto' }}>
          <table className="data-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Student Name</th>
                <th>Email</th>
                <th>Company</th>
                <th>Role</th>
                <th>CGPA</th>
                <th>Score</th>
                <th>Status</th>
                <th>Applied</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredApps.map((app, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 600 }}>{app.student_name}</td>
                  <td style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>{app.student_email}</td>
                  <td style={{ fontWeight: 600 }}>{app.company_name}</td>
                  <td>{app.job_role || '—'}</td>
                  <td style={{ fontWeight: 600 }}>{app.cgpa}</td>
                  <td style={{ color: '#667eea', fontWeight: 700 }}>{app.score || 0}</td>
                  <td>
                    <span style={{
                      padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 600,
                      background: `${statusColors[app.status]}22`, color: statusColors[app.status]
                    }}>
                      {app.status}
                    </span>
                  </td>
                  <td style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>
                    {new Date(app.applied_at).toLocaleDateString()}
                  </td>
                  <td>
                    <button onClick={() => { setSelectedApp(app); setShowModal(true); }}
                      className="btn-primary" style={{ padding: '6px 12px', fontSize: '11px' }}>
                      Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Application Detail Modal */}
      {showModal && selectedApp && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center',
          justifyContent: 'center', zIndex: 1000, padding: '16px'
        }} onClick={() => setShowModal(false)}>
          <div className="glass-card" style={{ maxWidth: '600px', width: '100%', maxHeight: '80vh', overflowY: 'auto' }}
            onClick={(e) => e.stopPropagation()}>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '16px' }}>
              <div>
                <h2 style={{ fontSize: '20px', fontWeight: 800 }}>{selectedApp.student_name}</h2>
                <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', marginTop: '4px' }}>
                  Applied for {selectedApp.company_name} — {selectedApp.job_role}
                </div>
              </div>
              <button onClick={() => setShowModal(false)} style={{
                background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)',
                cursor: 'pointer', fontSize: '24px'
              }}>✕</button>
            </div>

            <div style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', marginBottom: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginBottom: '4px' }}>EMAIL</div>
                  <div style={{ fontSize: '13px', fontWeight: 600 }}>{selectedApp.student_email}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginBottom: '4px' }}>CGPA</div>
                  <div style={{ fontSize: '18px', fontWeight: 800, color: '#667eea' }}>{selectedApp.cgpa}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginBottom: '4px' }}>APPLICATION SCORE</div>
                  <div style={{ fontSize: '18px', fontWeight: 800, color: '#43e97b' }}>{selectedApp.score}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginBottom: '4px' }}>PLACEMENT STATUS</div>
                  <div style={{ fontSize: '13px', fontWeight: 600 }}>{selectedApp.placement_status}</div>
                </div>
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <h4 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '8px' }}>Branch & Skills</h4>
              <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)', marginBottom: '8px' }}>
                <strong>Branch:</strong> {selectedApp.branch}
              </p>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {selectedApp.skills?.split(',').map((skill, i) => (
                  <span key={i} style={{
                    padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 600,
                    background: 'rgba(167,139,250,0.12)', color: '#a78bfa'
                  }}>{skill.trim()}</span>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <h4 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '8px' }}>Test Scores</h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                <div style={{ padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px' }}>
                  <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginBottom: '4px' }}>APTITUDE</div>
                  <div style={{ fontSize: '16px', fontWeight: 700 }}>{selectedApp.aptitude_score || 0}</div>
                </div>
                <div style={{ padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px' }}>
                  <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginBottom: '4px' }}>CODING</div>
                  <div style={{ fontSize: '16px', fontWeight: 700 }}>{selectedApp.coding_score || 0}</div>
                </div>
                <div style={{ padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px' }}>
                  <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginBottom: '4px' }}>INTERVIEW</div>
                  <div style={{ fontSize: '16px', fontWeight: 700 }}>{selectedApp.interview_score || 0}</div>
                </div>
              </div>
            </div>

            {/* Status Update Section */}
            <div style={{ marginBottom: '16px', padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: '10px' }}>
              <h4 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '12px' }}>Update Status</h4>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {statuses.map(status => (
                  <button key={status}
                    onClick={() => handleStatusUpdate(selectedApp.id, status)}
                    disabled={updatingId === selectedApp.id}
                    style={{
                      padding: '8px 14px', borderRadius: '6px', fontSize: '12px', fontWeight: 600,
                      background: selectedApp.status === status ? `${statusColors[status]}33` : 'rgba(255,255,255,0.05)',
                      border: `1px solid ${selectedApp.status === status ? statusColors[status] : 'rgba(255,255,255,0.1)'}`,
                      color: selectedApp.status === status ? statusColors[status] : 'rgba(255,255,255,0.6)',
                      cursor: 'pointer',
                      opacity: updatingId === selectedApp.id ? 0.5 : 1
                    }}>
                    {updatingId === selectedApp.id ? '...' : status}
                  </button>
                ))}
              </div>
            </div>

            <button onClick={() => setShowModal(false)} className="btn-secondary" style={{ width: '100%', padding: '10px' }}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
