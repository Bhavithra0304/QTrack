import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getTokenById } from '../../api/services';
import { useSocket } from '../../context/SocketContext';
import Layout from '../../components/Layout';
import Loader from '../../components/Loader';
import './QueueTracker.css';

const STATUS_LABELS = {
  waiting:   { label: 'Waiting in Queue',        color: 'orange', icon: '⏳' },
  serving:   { label: 'Currently Being Served',  color: 'blue',   icon: '🔔' },
  completed: { label: 'Service Completed',        color: 'green',  icon: '✅' },
  skipped:   { label: 'Token Skipped',            color: 'gray',   icon: '⏭️' },
  cancelled: { label: 'Token Cancelled',          color: 'red',    icon: '❌' },
};

const QueueTracker = () => {
  const { id } = useParams();
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const { joinQueue, leaveQueue, onQueueUpdate } = useSocket();

  const fetchToken = useCallback(() => {
    getTokenById(id).then(r => setToken(r.data)).catch(console.error).finally(() => setLoading(false));
  }, [id]);

  useEffect(() => { fetchToken(); }, [fetchToken]);

  useEffect(() => {
    if (!token?.department?._id) return;
    const deptId = token.department._id;
    joinQueue(deptId);
    const cleanup = onQueueUpdate(() => fetchToken());
    return () => { leaveQueue(deptId); cleanup?.(); };
  }, [token?.department?._id, joinQueue, leaveQueue, onQueueUpdate, fetchToken]);

  if (loading) return <Layout><Loader text="Loading token..." /></Layout>;
  if (!token)  return <Layout><div className="not-found">Token not found</div></Layout>;

  const statusInfo = STATUS_LABELS[token.status] || STATUS_LABELS.waiting;

  return (
    <Layout>
      <div className="tracker-page">
        <div className="tracker-header">
          <Link to="/my-tokens" className="back-link">← Back to My Tokens</Link>
          <div className="live-badge">
            <span className="live-dot" /> LIVE
          </div>
        </div>

        <div className="tracker-card">
          <div className={`tracker-status status-bg-${statusInfo.color}`}>
            <span className="status-icon-lg">{statusInfo.icon}</span>
            <span>{statusInfo.label}</span>
          </div>

          <div className="token-display">
            <div className="token-num-big">{token.tokenNumber}</div>
            <div className="token-dept-name">{token.department?.name}</div>
            <div className="token-org-name">{token.organization?.name}</div>
          </div>

          {token.status === 'waiting' && (
            <div className="tracker-stats">
              <div className="tracker-stat">
                <div className="tstat-value">{token.position || '—'}</div>
                <div className="tstat-label">Position</div>
              </div>
              <div className="tracker-stat highlight">
                <div className="tstat-value">{token.estimatedWaitTime || 0}</div>
                <div className="tstat-label">Minutes ETA</div>
              </div>
              <div className="tracker-stat">
                <div className="tstat-value">{token.priority}</div>
                <div className="tstat-label">Priority</div>
              </div>
            </div>
          )}

          {token.status === 'serving' && (
            <div className="serving-info">
              <span>Please proceed to</span>
              <strong>{token.counter?.name || 'your counter'}</strong>
            </div>
          )}

          {token.status === 'completed' && (
            <div className="completed-info">
              <p>Thank you for using SmartQueue!</p>
              <Link to="/generate-token" className="btn-new-token">+ Get Another Token</Link>
            </div>
          )}

          <div className="tracker-info-grid">
            <div className="info-item"><span>Token</span><strong>{token.tokenNumber}</strong></div>
            <div className="info-item">
              <span>Priority</span>
              <strong className={`priority-text-${token.priority}`}>{token.priority}</strong>
            </div>
            <div className="info-item"><span>Department</span><strong>{token.department?.name}</strong></div>
            <div className="info-item"><span>Avg Service</span><strong>{token.department?.avgServiceTime} min</strong></div>
          </div>

          <div className="tracker-note">
            🔄 Updates automatically — no refresh needed
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default QueueTracker;
