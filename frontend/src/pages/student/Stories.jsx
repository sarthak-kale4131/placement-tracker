import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../api/axios';

export default function Stories() {
  const [stories, setStories] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/stories').then(res => setStories(res.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}><span className="gradient-text">Loading stories...</span></div>;

  // Blog post detail view
  if (selected) {
    return (
      <div style={{ padding: '24px 32px', maxWidth: '800px', margin: '0 auto' }}>
        <button onClick={() => setSelected(null)} className="btn-outline" style={{ marginBottom: '20px', fontSize: '12px', padding: '8px 14px' }}>
          ← Back to Stories
        </button>
        <article className="glass-card animate-fade-in">
          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
            {selected.tags?.split(',').map((tag, i) => (
              <span key={i} style={{
                padding: '3px 10px', borderRadius: '6px', fontSize: '10px', fontWeight: 600,
                background: 'rgba(102,126,234,0.15)', color: '#a78bfa'
              }}>{tag.trim()}</span>
            ))}
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '12px', lineHeight: 1.3 }}>{selected.title}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px', paddingBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{
              width: '40px', height: '40px', borderRadius: '50%', background: 'var(--gradient-primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700
            }}>{selected.student_name?.charAt(0)}</div>
            <div>
              <div style={{ fontWeight: 600, fontSize: '14px' }}>{selected.student_name}</div>
              <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>
                {selected.branch} • CGPA: {selected.cgpa} • {new Date(selected.created_at).toLocaleDateString()}
              </div>
            </div>
            <div style={{
              marginLeft: 'auto', padding: '6px 14px', borderRadius: '10px',
              background: 'rgba(67,233,123,0.1)', border: '1px solid rgba(67,233,123,0.2)'
            }}>
              <div style={{ fontSize: '11px', color: '#43e97b', fontWeight: 700 }}>{selected.company_name}</div>
              <div style={{ fontSize: '16px', fontWeight: 800, color: '#43e97b' }}>₹{selected.package_lpa} LPA</div>
            </div>
          </div>

          <div style={{ fontSize: '14px', lineHeight: 1.8, color: 'rgba(255,255,255,0.8)', whiteSpace: 'pre-line', marginBottom: '24px' }}>
            {selected.description}
          </div>

          {selected.tips && (
            <div style={{
              padding: '16px', borderRadius: '12px', background: 'rgba(102,126,234,0.08)',
              border: '1px solid rgba(102,126,234,0.15)'
            }}>
              <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#667eea', marginBottom: '10px' }}>💡 Tips & Advice</h3>
              <div style={{ fontSize: '13px', lineHeight: 1.8, color: 'rgba(255,255,255,0.7)', whiteSpace: 'pre-line' }}>
                {selected.tips}
              </div>
            </div>
          )}
        </article>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px 32px', maxWidth: '1200px', margin: '0 auto' }}>
      <div className="animate-fade-in" style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 800 }}>📝 <span className="gradient-text">Success Stories</span></h1>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px', marginTop: '4px' }}>
          Read experiences from students who cracked top companies
        </p>
      </div>

      {/* Featured Story */}
      {stories.length > 0 && (
        <div className="glass-card animate-fade-in" style={{
          marginBottom: '24px', cursor: 'pointer', padding: '32px',
          background: 'linear-gradient(135deg, rgba(102,126,234,0.08), rgba(118,75,162,0.08))',
          border: '1px solid rgba(102,126,234,0.15)'
        }} onClick={() => setSelected(stories[0])}>
          <div style={{ fontSize: '10px', fontWeight: 700, color: '#667eea', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }}>
            ⭐ Featured Story
          </div>
          <h2 style={{ fontSize: '20px', fontWeight: 800, marginBottom: '8px' }}>{stories[0].title}</h2>
          <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', lineHeight: 1.6, marginBottom: '12px' }}>
            {stories[0].description?.substring(0, 200)}...
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontWeight: 600, fontSize: '13px' }}>{stories[0].student_name}</span>
            <span style={{ color: 'rgba(255,255,255,0.3)' }}>•</span>
            <span style={{ color: '#43e97b', fontWeight: 700, fontSize: '13px' }}>{stories[0].company_name} — ₹{stories[0].package_lpa} LPA</span>
          </div>
        </div>
      )}

      {/* Story Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '16px' }}>
        {stories.slice(1).map((story, i) => (
          <div key={i} className="glass-card animate-fade-in" style={{ animationDelay: `${i * 0.05}s`, cursor: 'pointer' }}
            onClick={() => setSelected(story)}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '10px' }}>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {story.tags?.split(',').slice(0, 3).map((tag, j) => (
                  <span key={j} style={{
                    padding: '2px 8px', borderRadius: '5px', fontSize: '9px', fontWeight: 600,
                    background: 'rgba(167,139,250,0.12)', color: '#a78bfa'
                  }}>{tag.trim()}</span>
                ))}
              </div>
              <span style={{ fontSize: '14px', fontWeight: 800, color: '#43e97b' }}>₹{story.package_lpa} LPA</span>
            </div>
            <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '8px', lineHeight: 1.3 }}>{story.title}</h3>
            <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', lineHeight: 1.5, marginBottom: '12px' }}>
              {story.description?.substring(0, 120)}...
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.04)' }}>
              <div style={{
                width: '24px', height: '24px', borderRadius: '50%', background: 'var(--gradient-accent)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 700
              }}>{story.student_name?.charAt(0)}</div>
              <span style={{ fontSize: '12px', fontWeight: 600 }}>{story.student_name}</span>
              <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', marginLeft: 'auto' }}>
                {new Date(story.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
