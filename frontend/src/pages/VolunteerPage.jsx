import { useEffect, useState } from 'react';
import { requestApi } from '../api/freshrouteApi';

const STATUS_STYLES = {
  PENDING: 'bg-amber-100 text-amber-800',
  APPROVED: 'bg-blue-100 text-blue-800',
  REJECTED: 'bg-rose-100 text-rose-800',
  COLLECTED: 'bg-indigo-100 text-indigo-800',
  COMPLETED: 'bg-emerald-100 text-emerald-800',
};

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
}

export default function VolunteerPage() {
  const [pickups, setPickups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadPickups = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await requestApi.list();
      setPickups(res.data);
    } catch (err) {
      setPickups([]);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPickups();
  }, []);

  const handleCollect = async (id) => {
    setError('');
    setMessage('');
    setBusyId(id);
    try {
      const res = await requestApi.markCollected(id);
      setMessage(
        `Pickup #${id} marked COLLECTED at ${formatDate(res.data.collected_at)}.`
      );
      await loadPickups();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded bg-rose-50 p-3 text-sm text-rose-800">
          {error}
        </div>
      )}
      {message && (
        <div className="rounded bg-emerald-50 p-3 text-sm text-emerald-800">
          {message}
        </div>
      )}

      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold">Assigned Pickups</h2>
          <button
            type="button"
            onClick={loadPickups}
            disabled={loading}
            className="rounded border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            {loading ? 'Loading...' : 'Refresh'}
          </button>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500">Loading assigned pickups...</p>
        ) : pickups.length === 0 ? (
          <p className="text-sm text-slate-500">No pickups assigned yet.</p>
        ) : (
          <div className="space-y-2">
            {pickups.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded border border-slate-200 p-3 text-sm"
              >
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">
                      Pickup #{p.id} — {p.food_category} (Donation #{p.donation_id})
                    </p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        STATUS_STYLES[p.status] || 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {p.status}
                    </span>
                  </div>
                  <p className="text-slate-600">
                    Donor: {p.donor_name} | NGO: {p.ngo_name} | Volunteer:{' '}
                    {p.volunteer_name || `#${p.volunteer_id}`}
                  </p>
                  <p className="text-slate-600">
                    Location: {p.pickup_location} | Qty: {p.requested_qty}
                    {p.final_qty !== null ? ` | Final: ${p.final_qty}` : ''}
                  </p>
                  <p className="text-xs text-slate-500">
                    Deadline: {formatDate(p.collection_deadline)}
                    {p.collected_at ? ` | Collected: ${formatDate(p.collected_at)}` : ''}
                    {p.completed_at ? ` | Completed: ${formatDate(p.completed_at)}` : ''}
                  </p>
                </div>

                {p.status === 'APPROVED' && (
                  <button
                    type="button"
                    onClick={() => handleCollect(p.id)}
                    disabled={busyId === p.id}
                    className="rounded bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
                  >
                    {busyId === p.id ? 'Updating...' : 'Confirm Collection'}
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
