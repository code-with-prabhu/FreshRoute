import { useState } from 'react';
import { authApi } from "../api/freshRouteApi";

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'DONOR',
    ngo_id: '',
  });
  const [status, setStatus] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res =
        mode === 'login'
          ? await authApi.login({ email: form.email, password: form.password })
          : await authApi.register(form);

      localStorage.setItem('freshroute_token', res.data.token);
      setStatus(`Success: Logged in as ${res.data.user.email} (${res.data.user.role})`);
    } catch (err) {
      setStatus(`Error: ${err.message}`);
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex gap-2">
        <button
          type="button"
          onClick={() => setMode('login')}
          className={`flex-1 rounded py-2 text-sm font-medium ${
            mode === 'login' ? 'bg-emerald-600 text-white' : 'bg-slate-100'
          }`}
        >
          Login
        </button>
        <button
          type="button"
          onClick={() => setMode('register')}
          className={`flex-1 rounded py-2 text-sm font-medium ${
            mode === 'register' ? 'bg-emerald-600 text-white' : 'bg-slate-100'
          }`}
        >
          Register
        </button>
      </div>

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
          className="w-full rounded bg-emerald-600 py-2 text-sm font-medium text-white hover:bg-emerald-700"
        >
          {mode === 'login' ? 'Sign In' : 'Create Account'}
        </button>
      </form>

      {status && (
        <p className="mt-4 rounded bg-slate-100 p-2 text-xs text-slate-700">{status}</p>
      )}
    </div>
  );
}
