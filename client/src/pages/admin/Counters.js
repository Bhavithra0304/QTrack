import React, { useEffect, useState } from 'react';
import { getCounters, getOrganizations, getDepartments, createCounter, updateCounter, deleteCounter, getUsers } from '../../api/services';
import Layout from '../../components/Layout';
import Loader from '../../components/Loader';
import './AdminTable.css';

const emptyForm = { name: '', organization: '', department: '', assignedStaff: '', status: 'open' };

const Counters = () => {
  const [counters, setCounters] = useState([]);
  const [orgs, setOrgs] = useState([]);
  const [depts, setDepts] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchAll = async () => {
    try {
      const [c, o, u] = await Promise.all([getCounters({}), getOrganizations(), getUsers()]);
      setCounters(c.data);
      setOrgs(o.data);
      setStaff(u.data.filter(u => u.role === 'staff'));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  useEffect(() => {
    if (form.organization) {
      getDepartments(form.organization).then(r => setDepts(r.data)).catch(console.error);
    } else {
      setDepts([]);
    }
  }, [form.organization]);

  const openAdd = () => { setForm(emptyForm); setEditId(null); setError(''); setShowModal(true); };
  const openEdit = (c) => {
    setForm({
      name: c.name,
      organization: c.organization?._id || c.organization,
      department: c.department?._id || c.department,
      assignedStaff: c.assignedStaff?._id || c.assignedStaff || '',
      status: c.status
    });
    setEditId(c._id);
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = { ...form };
      if (!payload.assignedStaff) delete payload.assignedStaff;
      if (editId) await updateCounter(editId, payload);
      else await createCounter(payload);
      setShowModal(false);
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Deactivate this counter?')) return;
    try {
      await deleteCounter(id);
      fetchAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete');
    }
  };

  const statusColor = { open: 'green', busy: 'blue', closed: 'gray' };

  return (
    <Layout>
      <div className="admin-page">
        <div className="page-header">
          <div>
            <h1>Counters 🖥️</h1>
            <p>{counters.length} counters configured</p>
          </div>
          <button className="btn-add" onClick={openAdd}>+ Add Counter</button>
        </div>

        {loading ? <Loader /> : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Organization</th>
                  <th>Assigned Staff</th>
                  <th>Status</th>
                  <th>Current Token</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {counters.length === 0 ? (
                  <tr><td colSpan="7" className="empty-row">No counters found</td></tr>
                ) : counters.map(c => (
                  <tr key={c._id}>
                    <td><strong>{c.name}</strong></td>
                    <td>{c.department?.name || '—'}</td>
                    <td>{c.organization?.name || '—'}</td>
                    <td>{c.assignedStaff?.name || <span style={{ color: '#475569' }}>Unassigned</span>}</td>
                    <td>
                      <span className={`status-dot status-${statusColor[c.status]}`}>{c.status}</span>
                    </td>
                    <td>
                      {c.currentToken
                        ? <span style={{ fontFamily: 'monospace', color: '#0ea5e9' }}>{c.currentToken.tokenNumber}</span>
                        : <span style={{ color: '#475569' }}>—</span>}
                    </td>
                    <td>
                      <div className="action-btns">
                        <button className="btn-edit" onClick={() => openEdit(c)}>Edit</button>
                        <button className="btn-delete" onClick={() => handleDelete(c._id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>{editId ? 'Edit Counter' : 'Add Counter'}</h2>
                <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
              </div>
              {error && <div className="modal-error">{error}</div>}
              <form onSubmit={handleSubmit} className="modal-form">
                <div className="form-group">
                  <label>Counter Name *</label>
                  <input type="text" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Counter 1" />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Organization *</label>
                    <select required value={form.organization} onChange={e => setForm({ ...form, organization: e.target.value, department: '' })}>
                      <option value="">-- Select --</option>
                      {orgs.map(o => <option key={o._id} value={o._id}>{o.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Department *</label>
                    <select required value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}>
                      <option value="">-- Select --</option>
                      {depts.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Assign Staff</label>
                    <select value={form.assignedStaff} onChange={e => setForm({ ...form, assignedStaff: e.target.value })}>
                      <option value="">-- Unassigned --</option>
                      {staff.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Status</label>
                    <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                      <option value="open">Open</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                </div>
                <div className="modal-actions">
                  <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn-save" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Counters;
