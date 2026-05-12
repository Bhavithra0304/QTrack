import React, { useEffect, useState } from 'react';
import { getOverviewStats, getDepartmentStats, getHourlyStats, getPriorityStats } from '../../api/services';
import Layout from '../../components/Layout';
import StatCard from '../../components/StatCard';
import Loader from '../../components/Loader';
import './Analytics.css';

const Analytics = () => {
  const [overview, setOverview] = useState(null);
  const [deptStats, setDeptStats] = useState([]);
  const [hourly, setHourly] = useState([]);
  const [priority, setPriority] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getOverviewStats(), getDepartmentStats(), getHourlyStats(), getPriorityStats()])
      .then(([o, d, h, p]) => {
        setOverview(o.data);
        setDeptStats(d.data);
        setHourly(h.data);
        setPriority(p.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const maxHourly = Math.max(...hourly.map(h => h.count), 1);
  const maxDept   = Math.max(...deptStats.map(d => d.total), 1);
  const PRIORITY_COLORS = { normal: '#10b981', vip: '#f59e0b', emergency: '#ef4444' };
  const totalPriority = priority.reduce((s, p) => s + p.count, 0) || 1;

  return (
    <Layout>
      <div className="analytics-page">
        <div className="page-header">
          <h1>Analytics Dashboard</h1>
          <p>System-wide performance metrics and insights</p>
        </div>

        {loading ? <Loader text="Loading analytics..." /> : (
          <>
            {overview && (
              <div className="stats-grid">
                <StatCard title="Total Users"   value={overview.totalUsers}      icon="👥" color="purple" />
                <StatCard title="Organizations" value={overview.totalOrgs}       icon="🏢" color="blue"   />
                <StatCard title="Total Tokens"  value={overview.totalTokens}     icon="🎫" color="orange" />
                <StatCard title="Completed"     value={overview.completedTokens} icon="✅" color="green"  />
                <StatCard title="Waiting Now"   value={overview.waitingTokens}   icon="⏳" color="orange" />
                <StatCard title="Avg Wait"      value={`${overview.avgWaitTime}m`} icon="⏱️" color="blue" />
              </div>
            )}

            <div className="charts-grid">
              {/* Hourly Traffic */}
              <div className="chart-card">
                <div className="chart-card-header">
                  <h2>Today's Hourly Traffic</h2>
                  <span className="chart-badge">Live</span>
                </div>
                <div className="bar-chart">
                  {hourly.filter((_, i) => i >= 7 && i <= 20).map(h => (
                    <div key={h.hour} className="bar-col">
                      <div className="bar-val">{h.count > 0 ? h.count : ''}</div>
                      <div className="bar" style={{ height: `${(h.count / maxHourly) * 100}%` }}
                        title={`${h.hour}:00 — ${h.count} tokens`} />
                      <div className="bar-label">{h.hour}h</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Priority Distribution */}
              <div className="chart-card">
                <div className="chart-card-header">
                  <h2>Priority Distribution</h2>
                  <span className="chart-badge">{totalPriority} total</span>
                </div>
                {priority.length === 0 ? <div className="no-data">No data available</div> : (
                  <div className="priority-chart">
                    {priority.map(p => (
                      <div key={p._id} className="priority-row">
                        <div className="pr-label">
                          <span className="pr-dot" style={{ background: PRIORITY_COLORS[p._id] }} />
                          <span>{p._id}</span>
                        </div>
                        <div className="pr-bar-wrap">
                          <div className="pr-bar" style={{
                            width: `${(p.count / totalPriority) * 100}%`,
                            background: PRIORITY_COLORS[p._id]
                          }} />
                        </div>
                        <div className="pr-count">{p.count}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Department Stats */}
            <div className="chart-card full-width">
              <div className="chart-card-header">
                <h2>Department Token Volume</h2>
                <span className="chart-badge">Top {deptStats.length}</span>
              </div>
              {deptStats.length === 0 ? <div className="no-data">No department data available</div> : (
                <div className="dept-chart">
                  {deptStats.map(d => (
                    <div key={d._id} className="dept-row">
                      <div className="dept-name">{d.name}</div>
                      <div className="dept-bar-wrap">
                        <div className="dept-bar-bg">
                          <div className="dept-bar-fill"  style={{ width: `${(d.total / maxDept) * 100}%` }} />
                          <div className="dept-bar-completed" style={{ width: `${(d.completed / maxDept) * 100}%` }} />
                        </div>
                      </div>
                      <div className="dept-nums">
                        <span className="dept-total">{d.total} total</span>
                        <span className="dept-done">{d.completed} done</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
};

export default Analytics;
