import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [role, setRole] = useState('employee');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirm) return toast.error('Passwords do not match!');
    if (password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      await api.post('/auth/register', { name, email, password, role });
      setSuccess(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md card text-center shadow-xl p-8">
          <div className="text-6xl mb-4">📧</div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Check your email!</h2>
          <p className="text-gray-500 mb-2">We sent a verification email to:</p>
          <p className="font-semibold text-primary-600 mb-6">{email}</p>
          <p className="text-gray-400 text-sm mb-6">Click the verify link in the email to activate your account.</p>
          <Link to="/login" className="btn-primary w-full justify-center">Back to Login</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex w-16 h-16 bg-primary-600 rounded-2xl items-center justify-center mb-4 shadow-lg">
            <span className="text-white font-bold text-2xl">SI</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">StockIQ Pro</h1>
          <p className="text-gray-500 mt-1 text-sm">Create your account</p>
        </div>
        <div className="card shadow-xl">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Create Account</h2>
          <div className="grid grid-cols-2 gap-3 mb-6">
            <button type="button" onClick={() => setRole('admin')}
              className={"p-3 rounded-xl border-2 text-center " + (role === 'admin' ? 'border-primary-500 bg-primary-50' : 'border-gray-200')}>
              <p className="text-sm font-medium">Admin</p>
              <p className="text-xs text-gray-400">Shop Owner</p>
            </button>
            <button type="button" onClick={() => setRole('employee')}
              className={"p-3 rounded-xl border-2 text-center " + (role === 'employee' ? 'border-primary-500 bg-primary-50' : 'border-gray-200')}>
              <p className="text-sm font-medium">Employee</p>
              <p className="text-xs text-gray-400">Shop Staff</p>
            </button>
          </div>
          {role === 'employee' && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-4">
              <p className="text-amber-700 text-xs">Employee accounts need admin approval before login.</p>
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Full Name</label>
              <input className="input" placeholder="John Doe" required value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div>
              <label className="label">Email</label>
              <input type="email" className="input" placeholder="you@example.com" required value={email} onChange={e => setEmail(e.target.value)} />
            </div>
            <div>
              <label className="label">Password</label>
              <input type="password" className="input" placeholder="Min 6 characters" required value={password} onChange={e => setPassword(e.target.value)} />
            </div>
            <div>
              <label className="label">Confirm Password</label>
              <input type="password" className="input" placeholder="Repeat password" required value={confirm} onChange={e => setConfirm(e.target.value)} />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 text-sm">
              {loading ? 'Creating...' : role === 'admin' ? 'Create Admin Account' : 'Register as Employee'}
            </button>
          </form>
          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account? <Link to="/login" className="text-primary-600 font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}