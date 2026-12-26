import { useEffect, useState } from 'react';
import { notificationApi } from '../api/freshRouteApi';

export default function NotificationsPage() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    notificationApi.list().then((res) => setItems(res.data));
  }, []);

  const handleMarkRead = async (id) => {
    await notificationApi.markAsRead(id);
    setItems((prev) =>
      prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
    );
  };

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5">
      <h2 className="mb-3 text-base font-semibold">In-App Notifications</h2>
      <div className="space-y-2">
        {items.map((n) => (
          <div
            key={n.id}
            className={`flex items-center justify-between rounded border p-3 text-sm ${
              n.is_read
                ? 'border-slate-200 bg-slate-50 text-slate-500'
                : 'border-emerald-200 bg-emerald-50 text-slate-900'
            }`}
          >
            <div>
              <p>{n.message}</p>
              <span className="text-xs text-slate-500">{n.created_at}</span>
            </div>
            {!n.is_read && (
              <button
                onClick={() => handleMarkRead(n.id)}
                className="rounded bg-slate-800 px-2.5 py-1 text-xs font-medium text-white"
              >
                Mark Read
              </button>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
