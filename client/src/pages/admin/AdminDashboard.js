import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getOverviewStats } from '../../api/services';
import Layout from '../../components/Layout';
import StatCard from '../../components/StatCard';
import Loader from '../../components/Loader';
import './AdminDashboard.css';

const quickLinks = [
  { to: '/admin/organizations', icon: '🏢', label: 'Organizations', color: 'purple' },
  { to: '/admin/departments',   icon: '🏬', label: 'Departments',   color: 'blue'   },
  { to: '/admin/counters',      icon: '🖥️', label: 'Counters',      color: 'green'  },
  { to: '/admin/users',         icon: '👥', label: 'Users',         color: 'orange' },
  { to: '/admin/analytics',     icon: '📈', label: 'Analytics',     color: 'red'    },
];

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getOverviewStats().then(r => setStats(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const now = new Date();
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <Layout>
      <div className="admin-dashboard">
        <div className="page-header">
          <div>
            <h1>{greeting}, {user?.name?.split(' ')[0]} 👋</h1>
            <p>Here's your system overview for {now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
          </div>
          <Link to="/admin/analytics" className="btn-analytics">View Analytics →</Link>
        </div>

        {loading ? <Loader text="Loading overview..." /> : stats && (
          <>
            <div className="stats-grid">
              <StatCard title="Total Users"     value={stats.totalUsers}      icon="👥" color="purple" />
              <StatCard title="Organizations"   value={stats.totalOrgs}       icon="🏢" color="blue"   />
              <StatCard title="Departments"     value={stats.totalDepts}      icon="🏬" color="green"  />
              <StatCard title="Total Tokens"    value={stats.totalTokens}     icon="🎫" color="orange" />
              <StatCard title="Completed"       value={stats.completedTokens} icon="✅" color="green"  subtitle="services done" />
              <StatCard title="Waiting Now"     value={stats.waitingTokens}   icon="⏳" color="orange" subtitle="in queue" />
              <StatCard title="Avg Wait Time"   value={`${stats.avgWaitTime}m`} icon="⏱️" color="blue" subtitle="per service" />
            </div>

            <div className="section">
              <div className="section-title">Quick Navigation</div>
              <div className="quick-links">
                {quickLinks.map(l => (
                  <Link key={l.to} to={l.to} className={`quick-link ql-${l.color}`}>
                    <div className="ql-icon-wrap">{l.icon}</div>
                    <span className="ql-label">Manage {l.label}</span>
                    <span className="ql-arrow">→</span>
                  </Link>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
};

export default AdminDashboard;
