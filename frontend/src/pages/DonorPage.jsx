import { useEffect, useState } from 'react';
import { donationApi, requestApi } from '../api/freshrouteApi';

const INITIAL_FORM = {
  food_category: 'Cooked Meals',
  total_qty: 20,
  pickup_location: '',
  collection_deadline: '',
};

export default function DonorPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [myDonations, setMyDonations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      setError('');
      const [donRes, reqRes] = await Promise.all([
        donationApi.getMine(),
        requestApi.list(),
      ]);
      setMyDonations(donRes.data);
      setRequests(reqRes.data);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handlePublish = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);

    try {
      const isoDeadline = new Date(form.collection_deadline).toISOString();
      const res = await donationApi.create({
        ...form,
        total_qty: Number(form.total_qty),
        collection_deadline: isoDeadline,
      });

      setMyDonations((prev) => [res.data, ...prev]);
      setForm(INITIAL_FORM);
      setMessage(`Published donation #${res.data.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDecision = async (id, action) => {
    setError('');
    setMessage('');
    try {
      const res =
        action === 'approve'
          ? await requestApi.approve(id)
          : await requestApi.reject(id);
      setMessage(`Request #${id} marked ${res.data.status}`);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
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

      {/* Step 1: Publish Food */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="mb-4 text-base font-semibold">Publish Surplus Food</h2>
        <form onSubmit={handlePublish} className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            placeholder="Food Category (e.g. Bakery, Cooked Meals)"
            value={form.food_category}
            onChange={(e) => setForm({ ...form, food_category: e.target.value })}
            className="rounded border border-slate-300 px-3 py-2 text-sm"
            required
          />
          <input
            type="number"
            min="1"
            placeholder="Total Quantity"
            value={form.total_qty}
            onChange={(e) => setForm({ ...form, total_qty: e.target.value })}
            className="rounded border border-slate-300 px-3 py-2 text-sm"
            required
          />
          <input
            type="text"
            placeholder="Pickup Location"
            value={form.pickup_location}
            onChange={(e) => setForm({ ...form, pickup_location: e.target.value })}
            className="rounded border border-slate-300 px-3 py-2 text-sm"
            required
          />
          <input
            type="datetime-local"
            value={form.collection_deadline}
            onChange={(e) =>
              setForm({ ...form, collection_deadline: e.target.value })
            }
            className="rounded border border-slate-300 px-3 py-2 text-sm"
            required
          />

          <button
            type="submit"
            disabled={submitting}
            className="rounded bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2"
          >
            {submitting ? 'Publishing...' : 'Publish Donation'}
          </button>
        </form>
      </section>

      {/* Step 4: Incoming NGO Requests */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="mb-3 text-base font-semibold">Incoming Requests</h2>
        {requests.length === 0 ? (
          <p className="text-sm text-slate-500">No requests yet.</p>
        ) : (
          <div className="space-y-2">
            {requests.map((req) => (
              <div
                key={req.id}
                className="flex items-center justify-between rounded border border-slate-200 p-3 text-sm"
              >
                <div>
                  <p className="font-medium">
                    Request #{req.id} — {req.food_category} (Donation #{req.donation_id})
                  </p>
                  <p className="text-slate-600">
                    {req.ngo_name ? `NGO: ${req.ngo_name} | ` : ''}
                    Qty: {req.requested_qty} | Status: {req.status}
                  </p>
                </div>
                {req.status === 'PENDING' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleDecision(req.id, 'approve')}
                      className="rounded bg-emerald-600 px-3 py-1 text-xs font-medium text-white"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleDecision(req.id, 'reject')}
                      className="rounded bg-rose-600 px-3 py-1 text-xs font-medium text-white"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Published Donations */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="mb-3 text-base font-semibold">My Donations</h2>
        {myDonations.length === 0 ? (
          <p className="text-sm text-slate-500">No donations published yet.</p>
        ) : (
          <div className="space-y-2">
            {myDonations.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between rounded border border-slate-200 p-3 text-sm"
              >
                <div>
                  <p className="font-medium">{d.food_category}</p>
                  <p className="text-slate-600">{d.pickup_location}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium">
                    {d.available_qty} / {d.total_qty} available
                  </p>
                  <span className="text-xs text-slate-500">{d.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
