import { useEffect, useState } from 'react';
import { donationApi, requestApi, uploadApi } from '../api/freshRouteApi';

export default function DonorPage() {
  const [form, setForm] = useState({
    food_category: 'Cooked Meals',
    total_qty: 20,
    pickup_location: '',
    collection_deadline: '',
    image_url: '',
  });
  const [myDonations, setMyDonations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [message, setMessage] = useState('');

  const loadData = async () => {
    const [donRes, reqRes] = await Promise.all([
      donationApi.getMine(),
      requestApi.list(),
    ]);
    setMyDonations(donRes.data);
    setRequests(reqRes.data);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // Step 1a: Get pre-signed URL (mocked for now; real S3 PUT goes here later)
    const res = await uploadApi.getPresignedUrl(file.name, file.type);
    setForm((prev) => ({ ...prev, image_url: res.data.publicUrl }));
    setMessage(`Pre-signed URL ready: ${res.data.fileKey}`);
  };

  const handlePublish = async (e) => {
    e.preventDefault();
    const res = await donationApi.create({
      ...form,
      total_qty: Number(form.total_qty),
    });
    setMyDonations((prev) => [res.data, ...prev]);
    setMessage(`Published donation #${res.data.id}`);
  };

  const handleDecision = async (id, action) => {
    const res =
      action === 'approve'
        ? await requestApi.approve(id)
        : await requestApi.reject(id);
    setRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: res.data.status } : r))
    );
    setMessage(`Request #${id} marked ${res.data.status}`);
  };

  return (
    <div className="space-y-6">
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
          <input
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="text-sm sm:col-span-2"
          />
          <button
            type="submit"
            className="rounded bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 sm:col-span-2"
          >
            Publish Donation
          </button>
        </form>
      </section>

      {/* Step 4: Incoming NGO Requests */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="mb-3 text-base font-semibold">Incoming Requests</h2>
        <div className="space-y-2">
          {requests.map((req) => (
            <div
              key={req.id}
              className="flex items-center justify-between rounded border border-slate-200 p-3 text-sm"
            >
              <div>
                <p className="font-medium">
                  Request #{req.id} — Donation #{req.donation_id}
                </p>
                <p className="text-slate-600">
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
      </section>

      {/* Published Donations */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="mb-3 text-base font-semibold">My Donations</h2>
        <div className="space-y-2">
          {myDonations.map((d) => (
            <div
              key={d.id}
              className="flex justify-between rounded border border-slate-200 p-3 text-sm"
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
      </section>
    </div>
  );
}
