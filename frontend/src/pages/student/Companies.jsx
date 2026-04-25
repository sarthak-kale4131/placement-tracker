import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

export default function Companies() {
  const { user } = useAuth();
  const [companies, setCompanies] = useState([]);
  const [studentProfile, setStudentProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [applyingId, setApplyingId] = useState(null);
  const [message, setMessage] = useState('');
  const [appliedCompanies, setAppliedCompanies] = useState(new Set());

  // Filters
  const [filters, setFilters] = useState({
    status: 'Active',
    minPackage: '',
    maxPackage: '',
    location: '',
    experienceLevel: '',
    search: ''
  });

  useEffect(() => {
    const fetch = async () => {
      try {
        const [profileRes, compRes, appRes] = await Promise.all([
          api.get('/students/profile'),
          api.get('/companies', { params: { status: 'Active' } }),
          api.get('/applications/my')
        ]);
        setStudentProfile(profileRes.data);
        setCompanies(compRes.data);
        setAppliedCompanies(new Set(appRes.data.map(a => a.company_id)));
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  const handleFilterChange = async (e) => {
    const { name, value } = e.target;
    const newFilters = { ...filters, [name]: value };
    setFilters(newFilters);

    // Fetch filtered companies
    try {
      const params = {
        status: newFilters.status || undefined,
        min_package: newFilters.minPackage || undefined,
        max_package: newFilters.maxPackage || undefined,
        location: newFilters.location || undefined,
        experience_level: newFilters.experienceLevel || undefined,
        skills: studentProfile?.skills || undefined,
        search: newFilters.search || undefined
      };
      Object.keys(params).forEach(k => params[k] === undefined && delete params[k]);
      const res = await api.get('/companies', { params });
      setCompanies(res.data);
    } catch (err) { console.error(err); }
  };

  const handleApply = async () => {
    setApplyingId(selectedCompany.id);
    setMessage('');
    try {
      const res = await api.post('/applications/apply', { company_id: selectedCompany.id });
      setMessage(`✅ ${res.data.message} (Score: ${res.data.score})`);
      setAppliedCompanies(new Set([...appliedCompanies, selectedCompany.id]));
      setTimeout(() => setShowApplyModal(false), 1500);
    } catch (err) {
      setMessage(`❌ ${err.response?.data?.message || 'Failed to apply'}`);
    } finally {
      setApplyingId(null);
    }
  };

  if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}><span className="gradient-text">Loading companies...</span></div>;

  return (
    <div style={{ padding: '24px 32px', maxWidth: '1400px', margin: '0 auto' }}>
      <div className="animate-fade-in" style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 800 }}>🏢 <span className="gradient-text">Companies Hiring</span></h1>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px', marginTop: '4px' }}>
          Browse and apply to job openings
        </p>
      </div>

      {/* Filters */}
      <div className="glass-card" style={{ marginBottom: '24px', padding: '16px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
          <input type="text" name="search" placeholder="Search companies..." value={filters.search}
            onChange={handleFilterChange} style={{
              background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
              color: 'rgba(255,255,255,0.8)', padding: '8px 12px', borderRadius: '6px', fontSize: '13px'
            }} />
          
          <select name="status" value={filters.status} onChange={handleFilterChange} style={{
            background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
            color: 'rgba(255,255,255,0.8)', padding: '8px 12px', borderRadius: '6px', fontSize: '13px'
          }}>
            <option value="Active">Status: Active</option>
            <option value="">All</option>
            <option value="Closed">Closed</option>
            <option value="Upcoming">Upcoming</option>
          </select>

          <input type="number" name="minPackage" placeholder="Min Package (LPA)" value={filters.minPackage}
            onChange={handleFilterChange} style={{
              background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
              color: 'rgba(255,255,255,0.8)', padding: '8px 12px', borderRadius: '6px', fontSize: '13px'
            }} />

          <input type="number" name="maxPackage" placeholder="Max Package (LPA)" value={filters.maxPackage}
            onChange={handleFilterChange} style={{
              background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
              color: 'rgba(255,255,255,0.8)', padding: '8px 12px', borderRadius: '6px', fontSize: '13px'
            }} />

          <input type="text" name="location" placeholder="Location" value={filters.location}
            onChange={handleFilterChange} style={{
              background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
              color: 'rgba(255,255,255,0.8)', padding: '8px 12px', borderRadius: '6px', fontSize: '13px'
            }} />

          <select name="experienceLevel" value={filters.experienceLevel} onChange={handleFilterChange} style={{
            background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
            color: 'rgba(255,255,255,0.8)', padding: '8px 12px', borderRadius: '6px', fontSize: '13px'
          }}>
            <option value="">Experience Level</option>
            <option value="Entry Level">Entry Level</option>
            <option value="Mid Level">Mid Level</option>
            <option value="Senior Level">Senior Level</option>
          </select>
        </div>
      </div>

      {/* Companies Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '16px' }}>
        {companies.map((company, i) => (
          <div key={company.id} className="glass-card animate-fade-in" style={{ animationDelay: `${i * 0.05}s`, cursor: 'pointer' }}
            onClick={() => setSelectedCompany(company)}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 700 }}>{company.name}</h3>
                <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginTop: '2px' }}>
                  {company.location}
                </div>
              </div>
              <span className="badge badge-active" style={{
                background: company.hiring_status === 'Active' ? 'rgba(67,233,123,0.1)' : 'rgba(255,193,7,0.1)',
                color: company.hiring_status === 'Active' ? '#43e97b' : '#ffc107'
              }}>{company.hiring_status}</span>
            </div>

            <div style={{
              fontSize: '28px', fontWeight: 800, marginBottom: '12px',
              background: 'var(--gradient-success)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
            }}>
              ₹{company.package_lpa} LPA
            </div>

            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>
              {company.job_role} • {company.experience_level}
            </div>

            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginBottom: '12px', lineHeight: 1.6 }}>
              Min CGPA: {company.min_cgpa}
              {studentProfile && studentProfile.cgpa >= company.min_cgpa && 
                <span style={{ color: '#43e97b', marginLeft: '8px' }}>✓ Eligible</span>
              }
              {studentProfile && studentProfile.cgpa < company.min_cgpa && 
                <span style={{ color: '#f5576c', marginLeft: '8px' }}>✗ Not Eligible</span>
              }
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
              {company.required_skills?.split(',').slice(0, 3).map((s, j) => (
                <span key={j} style={{
                  padding: '3px 8px', borderRadius: '5px', fontSize: '10px', fontWeight: 600,
                  background: 'rgba(167,139,250,0.12)', color: '#a78bfa'
                }}>{s.trim()}</span>
              ))}
            </div>

            <div style={{ paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)' }}>
                Click to view details
              </div>
              {appliedCompanies.has(company.id) ? (
                <span style={{ color: '#43e97b', fontWeight: 600, fontSize: '12px' }}>✓ Applied</span>
              ) : (
                <button onClick={(e) => { e.stopPropagation(); setSelectedCompany(company); setShowApplyModal(true); }}
                  className="btn-primary" style={{ padding: '8px 16px', fontSize: '12px' }}>
                  Apply
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Job Details Modal */}
      {selectedCompany && !showApplyModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center',
          justifyContent: 'center', zIndex: 1000, padding: '16px'
        }} onClick={() => setSelectedCompany(null)}>
          <div className="glass-card" style={{ maxWidth: '600px', width: '100%', maxHeight: '80vh', overflowY: 'auto' }}
            onClick={(e) => e.stopPropagation()}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '16px' }}>
              <div>
                <h2 style={{ fontSize: '24px', fontWeight: 800 }}>{selectedCompany.name}</h2>
                <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.5)', marginTop: '4px' }}>{selectedCompany.job_role}</div>
              </div>
              <button onClick={() => setSelectedCompany(null)} style={{
                background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)',
                cursor: 'pointer', fontSize: '24px'
              }}>✕</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px', padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: '10px' }}>
              <div>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginBottom: '4px' }}>PACKAGE</div>
                <div style={{ fontSize: '24px', fontWeight: 800, color: '#43e97b' }}>₹{selectedCompany.package_lpa} LPA</div>
              </div>
              <div>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginBottom: '4px' }}>MIN CGPA</div>
                <div style={{ fontSize: '20px', fontWeight: 700 }}>{selectedCompany.min_cgpa}</div>
              </div>
              <div>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginBottom: '4px' }}>LOCATION</div>
                <div style={{ fontSize: '14px', fontWeight: 600 }}>{selectedCompany.location}</div>
              </div>
              <div>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginBottom: '4px' }}>EXPERIENCE</div>
                <div style={{ fontSize: '14px', fontWeight: 600 }}>{selectedCompany.experience_level}</div>
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <h4 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '8px' }}>📋 Description</h4>
              <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)', lineHeight: 1.6 }}>{selectedCompany.job_description}</p>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <h4 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '8px' }}>⚙️ Required Skills</h4>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {selectedCompany.required_skills?.split(',').map((s, i) => (
                  <span key={i} style={{
                    padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 600,
                    background: 'rgba(167,139,250,0.12)', color: '#a78bfa'
                  }}>{s.trim()}</span>
                ))}
              </div>
            </div>

            {selectedCompany.benefits && (
              <div style={{ marginBottom: '16px' }}>
                <h4 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '8px' }}>🎁 Benefits</h4>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {selectedCompany.benefits?.split(',').map((b, i) => (
                    <span key={i} style={{
                      padding: '4px 10px', borderRadius: '4px', fontSize: '11px',
                      background: 'rgba(67,233,123,0.1)', color: '#43e97b'
                    }}>{b.trim()}</span>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: '12px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <button onClick={() => setSelectedCompany(null)} className="btn-secondary" style={{ flex: 1, padding: '10px' }}>
                Close
              </button>
              {!appliedCompanies.has(selectedCompany.id) && (
                <button onClick={() => setShowApplyModal(true)} className="btn-primary" style={{ flex: 1, padding: '10px' }}>
                  Apply Now
                </button>
              )}
              {appliedCompanies.has(selectedCompany.id) && (
                <button disabled className="btn-primary" style={{ flex: 1, padding: '10px', opacity: 0.5 }}>
                  ✓ Already Applied
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Apply Confirmation Modal */}
      {showApplyModal && selectedCompany && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center',
          justifyContent: 'center', zIndex: 1001, padding: '16px'
        }} onClick={() => !applyingId && setShowApplyModal(false)}>
          <div className="glass-card" style={{ maxWidth: '400px', width: '100%' }}
            onClick={(e) => e.stopPropagation()}>
            
            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '12px' }}>Confirm Application</h3>
            
            <div style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', marginBottom: '16px' }}>
              <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)', marginBottom: '8px' }}>
                You are applying for <strong>{selectedCompany.name}</strong> as a <strong>{selectedCompany.job_role}</strong>.
              </p>
              <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>
                Your current CGPA: <strong>{studentProfile?.cgpa || '—'}</strong> (Required: {selectedCompany.min_cgpa})
              </p>
            </div>

            {message && (
              <div style={{
                padding: '10px 12px', borderRadius: '8px', marginBottom: '16px', fontSize: '12px',
                background: message.startsWith('✅') ? 'rgba(67,233,123,0.1)' : 'rgba(245,87,108,0.1)',
                border: `1px solid ${message.startsWith('✅') ? 'rgba(67,233,123,0.2)' : 'rgba(245,87,108,0.2)'}`,
                color: message.startsWith('✅') ? '#43e97b' : '#f5576c'
              }}>{message}</div>
            )}

            <div style={{ display: 'flex', gap: '12px' }}>
              <button onClick={() => { setShowApplyModal(false); setMessage(''); }}
                disabled={applyingId} className="btn-secondary" style={{ flex: 1 }}>
                Cancel
              </button>
              <button onClick={handleApply} disabled={applyingId}
                className="btn-primary" style={{ flex: 1 }}>
                {applyingId ? 'Applying...' : 'Confirm Apply'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
