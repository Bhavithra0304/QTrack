import React, { useEffect, useState } from 'react';
import { getDepartments, getOrganizations, createDepartment, updateDepartment, deleteDepartment } from '../../api/services';
import Layout from '../../components/Layout';
import Loader from '../../components/Loader';
import './AdminTable.css';

const emptyForm = { name: '', organization: '', prefix: '', avgServiceTime: 10, description: '' };

const Departments = () => {
  const [depts, setDepts] = useState([]);
  const [orgs, setOrgs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [filterOrg, setFilterOrg] = useState('');

  const fetchData = async () => {
    try {
      const [d, o] = await Promise.all([getDepartments(filterOrg), getOrganizations()]);
      setDepts(d.data);
      setOrgs(o.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [filterOrg]); // eslint-disable-line

  const openAdd = () => { setForm(emptyForm); setEditId(null); setError(''); setShowModal(true); };
  const openEdit = (d) => {
    setForm({
      name: d.name, organization: d.organization?._id || d.organization,
      prefix: d.prefix, avgServiceTime: d.avgServiceTime, description: d.description || ''
    });
    setEditId(d._id);
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editId) await updateDepartment(editId, form);
      else await createDepartment(form);
      setShowModal(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Deactivate this department?')) return;
    try {
      await deleteDepartment(id);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete');
    }
  };

  return (
    <Layout>
      <div className="admin-page">
        <div className="page-header">
          <div>
            <h1>Departments 🏬</h1>
            <p>{depts.length} departments registered</p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <select
              className="filter-select"
              value={filterOrg}
              onChange={e => setFilterOrg(e.target.value)}
            >
              <option value="">All Organizations</option>
              {orgs.map(o => <option key={o._id} value={o._id}>{o.name}</option>)}
            </select>
            <button className="btn-add" onClick={openAdd}>+ Add Department</button>
          </div>
        </div>

        {loading ? <Loader /> : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Organization</th>
                  <th>Prefix</th>
                  <th>Avg Service Time</th>
                  <th>Tokens Issued</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {depts.length === 0 ? (
                  <tr><td colSpan="6" className="empty-row">No departments found</td></tr>
                ) : depts.map(d => (
                  <tr key={d._id}>
                    <td><strong>{d.name}</strong></td>
                    <td>{d.organization?.name || '—'}</td>
                    <td><span className="type-badge">{d.prefix}</span></td>
                    <td>{d.avgServiceTime} min</td>
                    <td>{d.currentTokenNumber}</td>
                    <td>
                      <div className="action-btns">
                        <button className="btn-edit" onClick={() => openEdit(d)}>Edit</button>
                        <button className="btn-delete" onClick={() => handleDelete(d._id)}>Delete</button>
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
                <h2>{editId ? 'Edit Department' : 'Add Department'}</h2>
                <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
              </div>
              {error && <div className="modal-error">{error}</div>}
              <form onSubmit={handleSubmit} className="modal-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Name *</label>
                    <input type="text" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Cardiology" />
                  </div>
                  <div className="form-group">
                    <label>Organization *</label>
                    <select required value={form.organization} onChange={e => setForm({ ...form, organization: e.target.value })}>
                      <option value="">-- Select --</option>
                      {orgs.map(o => <option key={o._id} value={o._id}>{o.name}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Token Prefix * (1-2 chars)</label>
                    <input type="text" required maxLength={2} value={form.prefix}
                      onChange={e => setForm({ ...form, prefix: e.target.value.toUpperCase() })}
                      placeholder="e.g. A" />
                  </div>
                  <div className="form-group">
                    <label>Avg Service Time (min)</label>
                    <input type="number" min={1} max={120} value={form.avgServiceTime}
                      onChange={e => setForm({ ...form, avgServiceTime: Number(e.target.value) })} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea rows="2" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Brief description..." />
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

export default Departments;
