import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getCounters, getDepartmentQueue } from '../../api/services';
import Layout from '../../components/Layout';
import StatCard from '../../components/StatCard';
import Loader from '../../components/Loader';
import './StaffDashboard.css';

const StaffDashboard = () => {
  const { user } = useAuth();
  const [counters, setCounters] = useState([]);
  const [queueStats, setQueueStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const params = {};
        if (user.department) params.department = user.department._id || user.department;
        const { data: ctrs } = await getCounters(params);
        setCounters(ctrs);
        if (user.department) {
          const deptId = user.department._id || user.department;
          const { data } = await getDepartmentQueue(deptId);
          setQueueStats(data.stats);
        }
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchData();
  }, [user]);

  const now = new Date();
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <Layout>
      <div className="staff-dashboard">
        <div className="page-header">
          <div>
            <h1>{greeting}, {user.name?.split(' ')[0]} 👋</h1>
            <p>Staff operations overview — manage your queue efficiently</p>
          </div>
          <Link to="/staff/queue-control" className="btn-control">Open Queue Control →</Link>
        </div>

        {loading ? <Loader /> : (
          <>
            {queueStats && (
              <div className="stats-grid">
                <StatCard title="Waiting"        value={queueStats.waiting}                icon="⏳" color="orange" />
                <StatCard title="Being Served"   value={queueStats.serving?.length || 0}  icon="🔔" color="blue"   />
                <StatCard title="Completed Today" value={queueStats.completed}             icon="✅" color="green"  />
                <StatCard title="Active Counters" value={queueStats.activeCounters}        icon="🖥️" color="purple" />
              </div>
            )}

            <div className="section">
              <div className="section-label">Your Counters</div>
              {counters.length === 0 ? (
                <div className="empty-msg">No counters assigned to your department</div>
              ) : (
                <div className="counters-grid">
                  {counters.map(c => (
                    <div key={c._id} className={`counter-card status-${c.status}`}>
                      <div className="counter-name">{c.name}</div>
                      <div className={`counter-status-badge badge-${c.status}`}>{c.status}</div>
                      {c.currentToken && (
                        <div className="counter-serving">Serving: <strong>{c.currentToken.tokenNumber}</strong></div>
                      )}
                      {c.assignedStaff && (
                        <div className="counter-staff">👤 {c.assignedStaff.name}</div>
                      )}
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

export default StaffDashboard;
