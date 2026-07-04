import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [pending, setPending] = useState([]);
  const [modal, setModal] = useState(false);
  const [tab, setTab] = useState('all');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'employee' });
  const [saving, setSaving] = useState(false);

  const fetchUsers = async () => {
    const res = await api.get('/users');
    setUsers(res.data.users);
    const pendingUsers = res.data.users.filter(u => u.status === 'pending');
    setPending(pendingUsers);
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleApprove = async (id, name) => {
    try {
      await api.put('/users/' + id + '/approve');
      toast.success(name + ' approved!');
      fetchUsers();
    } catch { toast.error('Failed to approve'); }
  };

  const handleReject = async (id, name) => {
    if (!window.confirm('Reject ' + name + '?')) return;
    try {
      await api.put('/users/' + id + '/reject');
      toast.success(name + ' rejected');
      fetchUsers();
    } catch { toast.error('Failed to reject'); }
  };

  const handleCreate = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      await api.post('/users', form);
      toast.success('User created');
      setModal(false);
      setForm({ name: '', email: '', password: '', role: 'employee' });
      fetchUsers();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const f = (key) => ({ value: form[key], onChange: e => setForm(p => ({...p, [key]: e.target.value})) });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">User Management</h1>
          {pending.length > 0 && <p className="text-sm text-amber-600 mt-1">{pending.length} employee(s) waiting for approval!</p>}
        </div>
        <button onClick={() => setModal(true)} className="btn-primary text-sm">+ Add User</button>
      </div>

      <div className="flex gap-2">
        <button onClick={() => setTab('all')} className={"px-4 py-2 rounded-xl text-sm font-medium " + (tab === 'all' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600')}>
          All Users ({users.length})
        </button>
        <button onClick={() => setTab('pending')} className={"px-4 py-2 rounded-xl text-sm font-medium " + (tab === 'pending' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600')}>
          Pending {pending.length > 0 && '(' + pending.length + ')'}
        </button>
      </div>

      {tab === 'pending' && (
        <div className="space-y-3">
          {pending.length === 0 && <div className="card text-center py-12 text-gray-400">No pending approvals!</div>}
          {pending.map(u => (
            <div key={u._id} className="card flex items-center gap-4">
              <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center text-amber-700 font-bold text-lg">
                {u.name?.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <p className="font-semibold text-gray-900 dark:text-white">{u.name}</p>
                <p className="text-sm text-gray-500">{u.email}</p>
                <p className="text-xs text-gray-400">Registered: {new Date(u.createdAt).toLocaleString()}</p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => handleApprove(u._id, u.name)} className="bg-green-500 hover:bg-green-600 text-white text-sm font-medium px-4 py-2 rounded-xl">Approve</button>
                <button onClick={() => handleReject(u._id, u.name)} className="bg-red-500 hover:bg-red-600 text-white text-sm font-medium px-4 py-2 rounded-xl">Reject</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'all' && (
        <div className="card p-0 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-dark-800">
              <tr>
                <th className="table-head">User</th>
                <th className="table-head">Email</th>
                <th className="table-head">Role</th>
                <th className="table-head">Status</th>
                <th className="table-head">Joined</th>
                <th className="table-head">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id} className="table-row">
                  <td className="table-cell">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-semibold text-sm">{u.name?.charAt(0)}</div>
                      <span className="font-medium text-gray-900 dark:text-white">{u.name}</span>
                    </div>
                  </td>
                  <td className="table-cell">{u.email}</td>
                  <td className="table-cell capitalize">{u.role}</td>
                  <td className="table-cell">
                    <span className={"px-2 py-1 rounded-full text-xs font-medium " + (u.status === 'approved' ? 'bg-green-100 text-green-700' : u.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700')}>
                      {u.status}
                    </span>
                  </td>
                  <td className="table-cell">{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td className="table-cell">
                    {u.status === 'pending' && <button onClick={() => handleApprove(u._id, u.name)} className="text-xs text-green-600 hover:underline mr-2">Approve</button>}
                    {u.status === 'pending' && <button onClick={() => handleReject(u._id, u.name)} className="text-xs text-red-500 hover:underline">Reject</button>}
                  </td>
                </tr>
              ))}
              {users.length === 0 && <tr><td colSpan={6} className="text-center py-8 text-gray-400 text-sm">No users found</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-dark-card rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex justify-between mb-5">
              <h3 className="font-semibold text-gray-900 dark:text-white">Add New User</h3>
              <button onClick={() => setModal(false)} className="text-gray-400 text-xl">X</button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div><label className="label">Full Name</label><input className="input" required {...f('name')} /></div>
              <div><label className="label">Email</label><input className="input" type="email" required {...f('email')} /></div>
              <div><label className="label">Password</label><input className="input" type="password" required minLength={6} {...f('password')} /></div>
              <div><label className="label">Role</label>
                <select className="input" {...f('role')}>
                  <option value="employee">Employee</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">{saving ? '...' : 'Create User'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}