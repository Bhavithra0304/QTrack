import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getMyTokens } from '../../api/services';
import Layout from '../../components/Layout';
import StatCard from '../../components/StatCard';
import TokenCard from '../../components/TokenCard';
import Loader from '../../components/Loader';
import './UserDashboard.css';

const UserDashboard = () => {
  const { user } = useAuth();
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyTokens().then(r => setTokens(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const stats = {
    total:     tokens.length,
    waiting:   tokens.filter(t => t.status === 'waiting').length,
    serving:   tokens.filter(t => t.status === 'serving').length,
    completed: tokens.filter(t => t.status === 'completed').length,
  };

  const activeTokens = tokens.filter(t => ['waiting', 'serving'].includes(t.status));
  const now = new Date();
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <Layout>
      <div className="user-dashboard">
        <div className="page-header">
          <div>
            <h1>{greeting}, {user.name?.split(' ')[0]} 👋</h1>
            <p>Manage your queue tokens and track your position in real-time</p>
          </div>
          <Link to="/generate-token" className="btn-generate">+ Get New Token</Link>
        </div>

        <div className="stats-grid">
          <StatCard title="Total Tokens"  value={stats.total}     icon="🎫" color="purple" />
          <StatCard title="Waiting"       value={stats.waiting}   icon="⏳" color="orange" />
          <StatCard title="Being Served"  value={stats.serving}   icon="🔔" color="blue"   />
          <StatCard title="Completed"     value={stats.completed} icon="✅" color="green"  />
        </div>

        {loading ? <Loader text="Loading tokens..." /> : (
          <>
            {activeTokens.length > 0 && (
              <div className="section">
                <div className="section-header">
                  <span className="section-label">Active Tokens</span>
                </div>
                {activeTokens.map(t => (
                  <Link key={t._id} to={`/track/${t._id}`} style={{ textDecoration: 'none' }}>
                    <TokenCard token={t} />
                  </Link>
                ))}
              </div>
            )}

            <div className="section">
              <div className="section-header">
                <span className="section-label">Recent Tokens</span>
                <Link to="/my-tokens" className="section-link">View All →</Link>
              </div>
              {tokens.length === 0 ? (
                <div className="empty-state">
                  <span className="empty-state-icon">🎫</span>
                  <p>No tokens yet. <Link to="/generate-token">Get your first token!</Link></p>
                </div>
              ) : (
                tokens.slice(0, 3).map(t => <TokenCard key={t._id} token={t} />)
              )}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
};

export default UserDashboard;
