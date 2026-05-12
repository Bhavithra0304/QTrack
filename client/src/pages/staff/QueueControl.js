import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getCounters, getDepartmentQueue, callNextToken, updateTokenStatus } from '../../api/services';
import { useSocket } from '../../context/SocketContext';
import Layout from '../../components/Layout';
import Loader from '../../components/Loader';
import './QueueControl.css';

const PRIORITY_ICONS = { normal: '🟢', vip: '⭐', emergency: '🚨' };

const QueueControl = () => {
  const { user } = useAuth();
  const [counters, setCounters] = useState([]);
  const [queue, setQueue] = useState([]);
  const [serving, setServing] = useState([]);
  const [stats, setStats] = useState(null);
  const [selectedCounter, setSelectedCounter] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState('');
  const { joinQueue, leaveQueue, onQueueUpdate } = useSocket();

  const deptId = user?.department?._id || user?.department;

  const fetchQueue = useCallback(async () => {
    if (!deptId) return;
    try {
      const { data } = await getDepartmentQueue(deptId);
      setQueue(data.queue);
      setServing(data.serving);
      setStats(data.stats);
    } catch (err) { console.error(err); }
  }, [deptId]);

  const fetchCounters = useCallback(async () => {
    try {
      const { data } = await getCounters({ department: deptId });
      setCounters(data);
      if (data.length > 0 && !selectedCounter) setSelectedCounter(data[0]._id);
    } catch (err) { console.error(err); }
  }, [deptId, selectedCounter]);

  useEffect(() => {
    Promise.all([fetchQueue(), fetchCounters()]).finally(() => setLoading(false));
  }, [fetchQueue, fetchCounters]);

  useEffect(() => {
    if (!deptId) return;
    joinQueue(deptId);
    const cleanup = onQueueUpdate(() => { fetchQueue(); fetchCounters(); });
    return () => { leaveQueue(deptId); cleanup?.(); };
  }, [deptId, joinQueue, leaveQueue, onQueueUpdate, fetchQueue, fetchCounters]);

  const showMessage = (msg) => { setMessage(msg); setTimeout(() => setMessage(''), 3500); };

  const handleCallNext = async () => {
    if (!selectedCounter) return showMessage('Please select a counter first');
    setActionLoading(true);
    try {
      const { data } = await callNextToken({ counterId: selectedCounter });
      showMessage(data.token ? `Now serving: ${data.token.tokenNumber}` : 'Queue is empty');
    } catch (err) {
      showMessage(err.response?.data?.message || 'Error calling next token');
    } finally { setActionLoading(false); }
  };

  const handleStatusUpdate = async (tokenId, status) => {
    setActionLoading(true);
    try {
      await updateTokenStatus(tokenId, { status });
      showMessage(`Token marked as ${status}`);
      fetchQueue(); fetchCounters();
    } catch (err) {
      showMessage(err.response?.data?.message || 'Error updating token');
    } finally { setActionLoading(false); }
  };

  if (!deptId) return (
    <Layout>
      <div className="no-dept">
        <span>⚠️</span>
        <p>No department assigned to your account. Please contact your administrator.</p>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div className="queue-control">
        <div className="control-header">
          <div>
            <h1>Queue Control Panel</h1>
            <p>Manage queue flow and serve customers efficiently</p>
          </div>
          {stats && (
            <div className="live-stats">
              <div className="live-stat"><span className="ls-val">{stats.waiting}</span><span className="ls-label">Waiting</span></div>
              <div className="live-stat"><span className="ls-val">{stats.activeCounters}</span><span className="ls-label">Counters</span></div>
              <div className="live-stat"><span className="ls-val">{stats.eta}m</span><span className="ls-label">ETA</span></div>
              <div className="live-stat"><span className="ls-val">{stats.completed}</span><span className="ls-label">Done</span></div>
            </div>
          )}
        </div>

        {message && <div className="control-message">ℹ {message}</div>}

        {loading ? <Loader text="Loading queue..." /> : (
          <div className="control-grid">
            {/* Left: Call Panel */}
            <div className="call-panel">
              <div className="panel-title">Call Next</div>

              <div className="form-group">
                <label>Active Counter</label>
                <select value={selectedCounter} onChange={e => setSelectedCounter(e.target.value)}>
                  <option value="">— Select Counter —</option>
                  {counters.map(c => (
                    <option key={c._id} value={c._id}>{c.name} · {c.status}</option>
                  ))}
                </select>
              </div>

              <button className="btn-call-next" onClick={handleCallNext}
                disabled={actionLoading || !selectedCounter || queue.length === 0}>
                {actionLoading ? 'Processing...' : '📢 Call Next Token'}
              </button>

              {queue.length === 0 && <div className="queue-empty-note">✓ Queue is empty</div>}

              {serving.length > 0 && (
                <div className="serving-section">
                  <div className="panel-title">Now Serving</div>
                  {serving.map(t => (
                    <div key={t._id} className="serving-token">
                      <div className="serving-token-num">{t.tokenNumber}</div>
                      <div className="serving-token-info">
                        <span>{t.user?.name}</span>
                        <span className="serving-counter">{t.counter?.name}</span>
                      </div>
                      <div className="serving-actions">
                        <button className="btn-complete" onClick={() => handleStatusUpdate(t._id, 'completed')} disabled={actionLoading}>✓ Done</button>
                        <button className="btn-skip"     onClick={() => handleStatusUpdate(t._id, 'skipped')}   disabled={actionLoading}>⏭ Skip</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Waiting Queue */}
            <div className="waiting-panel">
              <div className="waiting-panel-header">
                <div className="panel-title" style={{ margin: 0 }}>Waiting Queue</div>
                <span className="queue-count">{queue.length} in queue</span>
              </div>

              {queue.length === 0 ? (
                <div className="empty-queue">
                  <span className="empty-queue-icon">✓</span>
                  All customers have been served
                </div>
              ) : (
                <div className="queue-list">
                  {queue.map((t, idx) => (
                    <div key={t._id} className={`queue-item priority-${t.priority}`}>
                      <div className="qi-position">#{idx + 1}</div>
                      <div className="qi-token">{t.tokenNumber}</div>
                      <div className="qi-info">
                        <span className="qi-name">{t.user?.name}</span>
                        <span className="qi-priority">{PRIORITY_ICONS[t.priority]} {t.priority}</span>
                      </div>
                      <div className="qi-time">
                        {new Date(t.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                      <button className="btn-skip-queue" onClick={() => handleStatusUpdate(t._id, 'skipped')}
                        disabled={actionLoading} title="Skip token">⏭</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default QueueControl;
