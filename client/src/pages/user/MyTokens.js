import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyTokens, cancelToken } from '../../api/services';
import Layout from '../../components/Layout';
import TokenCard from '../../components/TokenCard';
import Loader from '../../components/Loader';
import './MyTokens.css';

const FILTERS = ['all', 'waiting', 'serving', 'completed', 'skipped', 'cancelled'];

const MyTokens = () => {
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const fetchTokens = () => {
    getMyTokens().then(r => setTokens(r.data)).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { fetchTokens(); }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this token?')) return;
    try {
      await cancelToken(id);
      fetchTokens();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel');
    }
  };

  const filtered = filter === 'all' ? tokens : tokens.filter(t => t.status === filter);

  return (
    <Layout>
      <div className="my-tokens-page">
        <div className="page-header">
          <div>
            <h1>My Tokens</h1>
            <p>{tokens.length} total tokens</p>
          </div>
          <Link to="/generate-token" className="btn-new">+ New Token</Link>
        </div>

        <div className="filter-tabs">
          {FILTERS.map(f => (
            <button key={f} className={`filter-tab ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
              <span className="filter-count">
                {f === 'all' ? tokens.length : tokens.filter(t => t.status === f).length}
              </span>
            </button>
          ))}
        </div>

        {loading ? <Loader text="Loading tokens..." /> : (
          <div className="tokens-list">
            {filtered.length === 0 ? (
              <div className="empty-state">
                <span>📋</span>
                <p>No {filter !== 'all' ? filter : ''} tokens found</p>
              </div>
            ) : (
              filtered.map(t => (
                <div key={t._id} className="token-row">
                  <Link to={`/track/${t._id}`} style={{ textDecoration: 'none', flex: 1 }}>
                    <TokenCard token={t} showActions={false} />
                  </Link>
                  {t.status === 'waiting' && (
                    <button className="btn-cancel-sm" onClick={() => handleCancel(t._id)}>Cancel</button>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default MyTokens;
