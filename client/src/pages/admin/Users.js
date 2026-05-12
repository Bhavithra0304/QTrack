import React, { useEffect, useState } from 'react';
import { getUsers, updateUser, getOrganizations, getDepartments } from '../../api/services';
import Layout from '../../components/Layout';
import Loader from '../../components/Loader';
import './AdminTable.css';

const ROLE_COLORS = { user: 'blue', staff: 'green', admin: 'orange' };

const Users = () => {
  const [users, setUsers] = useState([]);
  const [orgs, setOrgs] = useState([]);
  const [depts, setDepts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [form, setForm] = useState({ role: 'user', organization: '', department: '', isActive: true });
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  const fetchData = async () => {
    try {
      const [u, o] = await Promise.all([getUsers(), getOrganizations()]);
      setUsers(u.data);
      setOrgs(o.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  useEffect(() => {
    if (form.organization) {
      getDepartments(form.organization).then(r => setDepts(r.data)).catch(console.error);
    }
  }, [form.organization]);

  const openEdit = (u) => {
    setEditUser(u);
    setForm({
      role: u.role,
      organization: u.organization?._id || u.organization || '',
      department: u.department?._id || u.department || '',
      isActive: u.isActive
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form };
      if (!payload.organization) delete payload.organization;
      if (!payload.department) delete payload.department;
      await updateUser(editUser._id, payload);
      setShowModal(false);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      <div className="admin-page">
        <div className="page-header">
          <div>
            <h1>Users 👥</h1>
            <p>{users.length} registered users</p>
          </div>
          <input
            className="search-input"
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {loading ? <Loader /> : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Organization</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan="7" className="empty-row">No users found</td></tr>
                ) : filtered.map(u => (
                  <tr key={u._id}>
                    <td><strong>{u.name}</strong></td>
                    <td style={{ color: '#94a3b8' }}>{u.email}</td>
                    <td><span className={`role-tag role-${ROLE_COLORS[u.role]}`}>{u.role}</span></td>
                    <td>{u.organization?.name || '—'}</td>
                    <td>
                      <span className={`status-dot ${u.isActive ? 'status-green' : 'status-gray'}`}>
                        {u.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={{ color: '#64748b', fontSize: '0.8rem' }}>
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <button className="btn-edit" onClick={() => openEdit(u)}>Edit</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {showModal && editUser && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Edit User: {editUser.name}</h2>
                <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
              </div>
              <form onSubmit={handleSubmit} className="modal-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Role</label>
                    <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                      <option value="user">User</option>
                      <option value="staff">Staff</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Status</label>
                    <select value={form.isActive} onChange={e => setForm({ ...form, isActive: e.target.value === 'true' })}>
                      <option value="true">Active</option>
                      <option value="false">Inactive</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label>Organization</label>
                  <select value={form.organization} onChange={e => setForm({ ...form, organization: e.target.value, department: '' })}>
                    <option value="">-- None --</option>
                    {orgs.map(o => <option key={o._id} value={o._id}>{o.name}</option>)}
                  </select>
                </div>
                {form.organization && (
                  <div className="form-group">
                    <label>Department</label>
                    <select value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}>
                      <option value="">-- None --</option>
                      {depts.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                    </select>
                  </div>
                )}
                <div className="modal-actions">
                  <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn-save" disabled={saving}>{saving ? 'Saving...' : 'Update'}</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Users;
