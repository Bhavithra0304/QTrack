import React, { useEffect, useState } from 'react';
import { getOrganizations, createOrganization, updateOrganization, deleteOrganization } from '../../api/services';
import Layout from '../../components/Layout';
import Loader from '../../components/Loader';
import './AdminTable.css';

const ORG_TYPES = ['hospital', 'bank', 'government', 'service_center', 'salon', 'college', 'other'];

const emptyForm = { name: '', type: 'hospital', address: '', phone: '', email: '', description: '' };

const Organizations = () => {
  const [orgs, setOrgs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchOrgs = () => {
    getOrganizations().then(r => setOrgs(r.data)).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { fetchOrgs(); }, []);

  const openAdd = () => { setForm(emptyForm); setEditId(null); setError(''); setShowModal(true); };
  const openEdit = (org) => {
    setForm({ name: org.name, type: org.type, address: org.address || '', phone: org.phone || '', email: org.email || '', description: org.description || '' });
    setEditId(org._id);
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editId) await updateOrganization(editId, form);
      else await createOrganization(form);
      setShowModal(false);
      fetchOrgs();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Deactivate this organization?')) return;
    try {
      await deleteOrganization(id);
      fetchOrgs();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete');
    }
  };

  return (
    <Layout>
      <div className="admin-page">
        <div className="page-header">
          <div>
            <h1>Organizations 🏢</h1>
            <p>{orgs.length} organizations registered</p>
          </div>
          <button className="btn-add" onClick={openAdd}>+ Add Organization</button>
        </div>

        {loading ? <Loader /> : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orgs.length === 0 ? (
                  <tr><td colSpan="5" className="empty-row">No organizations found</td></tr>
                ) : orgs.map(o => (
                  <tr key={o._id}>
                    <td><strong>{o.name}</strong></td>
                    <td><span className="type-badge">{o.type}</span></td>
                    <td>{o.email || '—'}</td>
                    <td>{o.phone || '—'}</td>
                    <td>
                      <div className="action-btns">
                        <button className="btn-edit" onClick={() => openEdit(o)}>Edit</button>
                        <button className="btn-delete" onClick={() => handleDelete(o._id)}>Delete</button>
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
                <h2>{editId ? 'Edit Organization' : 'Add Organization'}</h2>
                <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
              </div>
              {error && <div className="modal-error">{error}</div>}
              <form onSubmit={handleSubmit} className="modal-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Name *</label>
                    <input type="text" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Organization name" />
                  </div>
                  <div className="form-group">
                    <label>Type *</label>
                    <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                      {ORG_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Email</label>
                    <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="contact@org.com" />
                  </div>
                  <div className="form-group">
                    <label>Phone</label>
                    <input type="text" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+1 234 567 8900" />
                  </div>
                </div>
                <div className="form-group">
                  <label>Address</label>
                  <input type="text" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="123 Main St, City" />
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

export default Organizations;
