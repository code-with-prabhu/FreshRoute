import { useEffect, useState } from 'react';
import { requestApi } from '../api/freshRouteApi';

export default function VolunteerPage() {
  const [pickups, setPickups] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    requestApi.list().then((res) => setPickups(res.data));
  }, []);

  const handleCollect = async (id) => {
    const res = await requestApi.markCollected(id);
    setPickups((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: res.data.status } : p))
    );
    setMessage(`Pickup #${id} marked COLLECTED at ${res.data.collected_at}`);
  };

  return (
    <div className="space-y-4">
      {message && (
        <div className="rounded bg-emerald-50 p-3 text-sm text-emerald-800">
          {message}
        </div>
      )}

      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="mb-3 text-base font-semibold">Assigned Pickups</h2>
        <div className="space-y-2">
          {pickups.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between rounded border border-slate-200 p-3 text-sm"
            >
              <div>
                <p className="font-medium">
                  Pickup #{p.id} — Donation #{p.donation_id}
                </p>
                <p className="text-slate-600">
                  Qty: {p.requested_qty} | Status: {p.status}
                </p>
              </div>
              {p.status !== 'COLLECTED' && p.status !== 'COMPLETED' && (
                <button
                  onClick={() => handleCollect(p.id)}
                  className="rounded bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white"
                >
                  Confirm Collection
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
