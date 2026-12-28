import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../api/freshrouteApi';

const ROLE_ROUTES = {
  DONOR: '/donor',
  NGO: '/listings',
  VOLUNTEER: '/volunteer',
};

const INITIAL_FORM = {
  name: '',
  email: '',
  password: '',
  role: 'DONOR',
  ngo_id: '',
};

export default function AuthPage({
  user,
  authLoading,
  onAuthSuccess,
  onLogout,
}) {
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res =
        mode === 'login'
          ? await authApi.login({
              email: form.email,
              password: form.password,
            })
          : await authApi.register({
              name: form.name,
              email: form.email,
              password: form.password,
              role: form.role,
              ngo_id:
                form.role === 'VOLUNTEER' && form.ngo_id !== ''
                  ? Number(form.ngo_id)
                  : null,
            });

      onAuthSuccess(res.data.user, res.data.token);
      navigate(ROLE_ROUTES[res.data.user.role] || '/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="mx-auto max-w-md rounded-lg border border-slate-200 bg-white p-6 text-center text-sm text-slate-500 shadow-sm">
        Loading active account...
      </div>
    );
  }

  if (user) {
    const dashboardPath = ROLE_ROUTES[user.role] || '/';
    return (
      <div className="mx-auto max-w-md space-y-4 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <h1 className="text-base font-semibold text-slate-900">
            Active Account
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Loaded from the current session token.
          </p>
        </div>

        <dl className="space-y-2 rounded border border-slate-200 bg-slate-50 p-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-slate-500">User ID</dt>
            <dd className="font-medium text-slate-900">#{user.id}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-500">Name</dt>
            <dd className="font-medium text-slate-900">{user.name}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-500">Email</dt>
            <dd className="font-medium text-slate-900">{user.email}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-500">Role</dt>
            <dd className="font-medium text-slate-900">{user.role}</dd>
          </div>
          {user.role === 'NGO' && (
            <div className="flex justify-between">
              <dt className="text-slate-500">Verification</dt>
              <dd
                className={`font-medium ${
                  user.is_verified ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {user.is_verified ? 'Verified' : 'Pending verification'}
              </dd>
            </div>
          )}
          {user.role === 'VOLUNTEER' && (
            <div className="flex justify-between">
              <dt className="text-slate-500">NGO ID</dt>
              <dd className="font-medium text-slate-900">
                {user.ngo_id ? `#${user.ngo_id}` : 'Unlinked'}
              </dd>
            </div>
          )}
        </dl>

        <div className="flex gap-2">
          <Link
            to={dashboardPath}
            className="flex-1 rounded bg-emerald-600 px-4 py-2 text-center text-sm font-medium text-white hover:bg-emerald-700"
          >
            Go to Dashboard
          </Link>
          <button
            type="button"
            onClick={onLogout}
            className="rounded border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Logout
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex gap-2">
        <button
          type="button"
          onClick={() => switchMode('login')}
          className={`flex-1 rounded py-2 text-sm font-medium ${
            mode === 'login' ? 'bg-emerald-600 text-white' : 'bg-slate-100'
          }`}
        >
          Login
        </button>
        <button
          type="button"
          onClick={() => switchMode('register')}
          className={`flex-1 rounded py-2 text-sm font-medium ${
            mode === 'register' ? 'bg-emerald-600 text-white' : 'bg-slate-100'
          }`}
        >
          Register
        </button>
      </div>

      {error && (
        <div className="mb-3 rounded bg-rose-50 p-2.5 text-xs text-rose-800">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        {mode === 'register' && (
          <input
            type="text"
            placeholder="Full Name / Organization"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
            required
          />
        )}
        <input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
          required
        />
        <input
          type="password"
          placeholder="Password"
          minLength={mode === 'register' ? 6 : undefined}
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
          required
        />
        {mode === 'register' && (
          <>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="DONOR">Donor</option>
              <option value="NGO">NGO</option>
              <option value="VOLUNTEER">Volunteer</option>
            </select>
            {form.role === 'VOLUNTEER' && (
              <input
                type="number"
                min="1"
                placeholder="NGO ID"
                value={form.ngo_id}
                onChange={(e) => setForm({ ...form, ngo_id: e.target.value })}
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
              />
            )}
          </>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded bg-emerald-600 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          {submitting
            ? 'Please wait...'
            : mode === 'login'
              ? 'Sign In'
              : 'Create Account'}
        </button>
      </form>
    </div>
  );
}
