import { useEffect, useState } from 'react';
import { notificationApi } from '../api/freshrouteApi';

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
}

export default function NotificationsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  const loadNotifications = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await notificationApi.list();
      setItems(res.data);
    } catch (err) {
      setItems([]);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleMarkRead = async (id) => {
    setError('');
    setBusyId(id);
    try {
      const res = await notificationApi.markAsRead(id);
      setItems((prev) =>
        prev.map((n) =>
          n.id === id ? { ...n, is_read: res.data.is_read } : n
        )
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const unreadCount = items.filter((n) => !n.is_read).length;

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded bg-rose-50 p-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold">In-App Notifications</h2>
            {unreadCount > 0 && (
              <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-xs font-medium text-white">
                {unreadCount} unread
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={loadNotifications}
            disabled={loading}
            className="rounded border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            {loading ? 'Loading...' : 'Refresh'}
          </button>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500">Loading notifications...</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-slate-500">No notifications yet.</p>
        ) : (
          <div className="space-y-2">
            {items.map((n) => (
              <div
                key={n.id}
                className={`flex flex-wrap items-center justify-between gap-3 rounded border p-3 text-sm ${
                  n.is_read
                    ? 'border-slate-200 bg-slate-50 text-slate-500'
                    : 'border-emerald-200 bg-emerald-50 text-slate-900'
                }`}
              >
                <div>
                  <p>{n.message}</p>
                  <span className="text-xs text-slate-500">
                    {formatDate(n.created_at)}
                  </span>
                </div>
                {!n.is_read && (
                  <button
                    type="button"
                    onClick={() => handleMarkRead(n.id)}
                    disabled={busyId === n.id}
                    className="rounded bg-slate-800 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-900 disabled:opacity-60"
                  >
                    {busyId === n.id ? 'Saving...' : 'Mark Read'}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
