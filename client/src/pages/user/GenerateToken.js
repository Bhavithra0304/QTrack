import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getOrganizations, getDepartments, generateToken } from '../../api/services';
import Layout from '../../components/Layout';
import Loader from '../../components/Loader';
import './GenerateToken.css';

const GenerateToken = () => {
  const [orgs, setOrgs] = useState([]);
  const [depts, setDepts] = useState([]);
  const [form, setForm] = useState({ organization: '', department: '', priority: 'normal' });
  const [loading, setLoading] = useState(false);
  const [loadingDepts, setLoadingDepts] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    getOrganizations().then(r => setOrgs(r.data)).catch(console.error);
  }, []);

  useEffect(() => {
    if (form.organization) {
      setLoadingDepts(true);
      getDepartments(form.organization).then(r => setDepts(r.data)).catch(console.error).finally(() => setLoadingDepts(false));
    } else {
      setDepts([]);
    }
    setForm(f => ({ ...f, department: '' }));
  }, [form.organization]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.department) return setError('Please select a department');
    setLoading(true); setError('');
    try {
      const { data } = await generateToken(form);
      navigate(`/track/${data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate token');
    } finally { setLoading(false); }
  };

  const selectedOrg  = orgs.find(o => o._id === form.organization);
  const selectedDept = depts.find(d => d._id === form.department);

  return (
    <Layout>
      <div className="generate-page">
        <div className="page-header-simple">
          <h1>Get Queue Token</h1>
          <p>Select your organization and department to join the queue</p>
        </div>

        <div className="generate-container">
          <form onSubmit={handleSubmit} className="generate-form">
            {error && <div className="form-error">⚠ {error}</div>}

            <div className="form-group">
              <label>Organization</label>
              <select value={form.organization} onChange={e => setForm({ ...form, organization: e.target.value })} required>
                <option value="">— Select Organization —</option>
                {orgs.map(o => <option key={o._id} value={o._id}>{o.name} · {o.type}</option>)}
              </select>
            </div>

            {form.organization && (
              <div className="form-group">
                <label>Department / Service</label>
                {loadingDepts ? <Loader text="Loading departments..." /> : (
                  <select value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} required>
                    <option value="">— Select Department —</option>
                    {depts.map(d => <option key={d._id} value={d._id}>{d.name} · ~{d.avgServiceTime} min/person</option>)}
                  </select>
                )}
              </div>
            )}

            <div className="form-group">
              <label>Priority Type</label>
              <div className="priority-options">
                {['normal', 'vip', 'emergency'].map(p => (
                  <label key={p} className={`priority-option ${form.priority === p ? 'selected' : ''}`}>
                    <input type="radio" name="priority" value={p}
                      checked={form.priority === p}
                      onChange={e => setForm({ ...form, priority: e.target.value })} />
                    <span className="priority-icon">{p === 'normal' ? '🟢' : p === 'vip' ? '⭐' : '🚨'}</span>
                    <span className="priority-label">{p}</span>
                  </label>
                ))}
              </div>
            </div>

            {selectedDept && (
              <div className="dept-info">
                <div className="dept-info-title">Service Summary</div>
                <div className="info-row"><span>Organization</span><strong>{selectedOrg?.name}</strong></div>
                <div className="info-row"><span>Department</span><strong>{selectedDept.name}</strong></div>
                <div className="info-row"><span>Avg Service Time</span><strong>{selectedDept.avgServiceTime} min</strong></div>
                <div className="info-row"><span>Token Prefix</span><strong>{selectedDept.prefix}</strong></div>
              </div>
            )}

            <button type="submit" className="btn-submit-token" disabled={loading || !form.department}>
              {loading ? 'Generating...' : '🎫 Generate My Token'}
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default GenerateToken;
