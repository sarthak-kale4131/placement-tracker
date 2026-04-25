import { useState, useEffect } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import api from '../../api/axios';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Title, Tooltip, Legend, Filler);

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { labels: { color: 'rgba(255,255,255,0.6)', font: { family: 'Inter' } } } },
  scales: {
    x: { ticks: { color: 'rgba(255,255,255,0.4)' }, grid: { color: 'rgba(255,255,255,0.04)' } },
    y: { ticks: { color: 'rgba(255,255,255,0.4)' }, grid: { color: 'rgba(255,255,255,0.04)' } }
  }
};

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/analytics').then(res => setAnalytics(res.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}><span className="gradient-text">Loading analytics...</span></div>;
  if (!analytics) return <div style={{ padding: '40px' }}>Failed to load analytics</div>;

  const { overview, branchWise, companyHiring, history } = analytics;

  // Historical placement rate chart
  const historyChart = {
    labels: history.map(h => h.year.toString()),
    datasets: [
      {
        label: 'Placed Students',
        data: history.map(h => h.placed_students),
        borderColor: '#667eea',
        backgroundColor: 'rgba(102,126,234,0.1)',
        fill: true, tension: 0.4
      },
      {
        label: 'Total Students',
        data: history.map(h => h.total_students),
        borderColor: 'rgba(255,255,255,0.3)',
        backgroundColor: 'rgba(255,255,255,0.03)',
        fill: true, tension: 0.4, borderDash: [5, 5]
      }
    ]
  };

  // Package trend
  const packageChart = {
    labels: history.map(h => h.year.toString()),
    datasets: [
      {
        label: 'Avg Package (LPA)',
        data: history.map(h => parseFloat(h.avg_package)),
        borderColor: '#43e97b', backgroundColor: 'rgba(67,233,123,0.1)',
        fill: true, tension: 0.4
      },
      {
        label: 'Highest Package (LPA)',
        data: history.map(h => parseFloat(h.highest_package)),
        borderColor: '#f093fb', backgroundColor: 'rgba(240,147,251,0.1)',
        fill: true, tension: 0.4
      }
    ]
  };

  // Branch-wise bar chart
  const branchChart = {
    labels: branchWise.map(b => b.branch || 'Unknown'),
    datasets: [
      { label: 'Total', data: branchWise.map(b => b.total), backgroundColor: 'rgba(102,126,234,0.6)', borderRadius: 6 },
      { label: 'Placed', data: branchWise.map(b => b.placed), backgroundColor: 'rgba(67,233,123,0.6)', borderRadius: 6 }
    ]
  };

  // Company hiring doughnut
  const companyDoughnut = {
    labels: companyHiring.slice(0, 6).map(c => c.name),
    datasets: [{
      data: companyHiring.slice(0, 6).map(c => c.applications),
      backgroundColor: ['#667eea', '#f093fb', '#43e97b', '#facc15', '#f5576c', '#38f9d7'],
      borderWidth: 0
    }]
  };

  return (
    <div style={{ padding: '24px 32px', maxWidth: '1400px', margin: '0 auto' }}>
      <div className="animate-fade-in" style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 800 }}>📊 <span className="gradient-text">Analytics Dashboard</span></h1>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px', marginTop: '4px' }}>
          Comprehensive placement analytics and trends
        </p>
      </div>

      {/* Overview Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
        {[
          { label: 'Total Students', value: overview.totalStudents, icon: '👥', color: '#667eea' },
          { label: 'Placed', value: overview.placedStudents, icon: '✅', color: '#43e97b' },
          { label: 'Placement Rate', value: `${overview.placementRate}%`, icon: '📈', color: '#f093fb' },
          { label: 'High Risk', value: overview.highRisk, icon: '🚨', color: '#f5576c' },
          { label: 'Active Companies', value: overview.activeCompanies, icon: '🏢', color: '#facc15' },
          { label: 'Avg Package', value: `₹${parseFloat(overview.avgPackage).toFixed(1)}L`, icon: '💰', color: '#38f9d7' },
          { label: 'In Process', value: overview.inProcess, icon: '⏳', color: '#a78bfa' },
          { label: 'Applications', value: overview.totalApplications, icon: '📋', color: '#ff6b6b' },
        ].map((stat, i) => (
          <div key={i} className="stat-card animate-fade-in" style={{ animationDelay: `${i * 0.05}s` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '10px', fontWeight: 600, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>{stat.label}</div>
                <div style={{ fontSize: '24px', fontWeight: 800, color: stat.color }}>{stat.value}</div>
              </div>
              <span style={{ fontSize: '24px' }}>{stat.icon}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
        <div className="glass-card animate-fade-in">
          <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '16px' }}>📈 Placement Trends (Year-wise)</h3>
          <div style={{ height: '280px' }}>
            <Line data={historyChart} options={chartOptions} />
          </div>
        </div>
        <div className="glass-card animate-fade-in">
          <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '16px' }}>💰 Package Trends (Year-wise)</h3>
          <div style={{ height: '280px' }}>
            <Line data={packageChart} options={chartOptions} />
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px', marginBottom: '24px' }}>
        <div className="glass-card animate-fade-in">
          <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '16px' }}>🎓 Branch-wise Placement</h3>
          <div style={{ height: '280px' }}>
            <Bar data={branchChart} options={chartOptions} />
          </div>
        </div>
        <div className="glass-card animate-fade-in">
          <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '16px' }}>🏢 Applications by Company</h3>
          <div style={{ height: '280px', display: 'flex', justifyContent: 'center' }}>
            <Doughnut data={companyDoughnut} options={{
              ...chartOptions, scales: undefined,
              plugins: { legend: { position: 'bottom', labels: { color: 'rgba(255,255,255,0.6)', padding: 10, font: { size: 11 } } } }
            }} />
          </div>
        </div>
      </div>

      {/* Historical Data Table */}
      <div className="glass-card animate-fade-in">
        <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '16px' }}>📊 Year-wise Placement Data</h3>
        <table className="data-table">
          <thead>
            <tr><th>Year</th><th>Total Students</th><th>Placed</th><th>Rate</th><th>Avg Pkg</th><th>Highest Pkg</th><th>Top Recruiter</th><th>Offers</th></tr>
          </thead>
          <tbody>
            {history.map((h, i) => (
              <tr key={i}>
                <td style={{ fontWeight: 700 }}>{h.year}</td>
                <td>{h.total_students}</td>
                <td style={{ color: '#43e97b', fontWeight: 600 }}>{h.placed_students}</td>
                <td style={{ fontWeight: 600 }}>{h.total_students > 0 ? Math.round((h.placed_students / h.total_students) * 100) : 0}%</td>
                <td>{h.avg_package} LPA</td>
                <td style={{ color: '#f093fb', fontWeight: 700 }}>{h.highest_package} LPA</td>
                <td>{h.top_recruiter}</td>
                <td>{h.offers_count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
