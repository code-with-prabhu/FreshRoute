import { useEffect, useState } from 'react';
import { donationApi, requestApi } from '../api/freshrouteApi';

const INITIAL_FILTERS = {
  location: '',
  category: '',
  deadlineBefore: '',
};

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

function buildFilterQuery(filters) {
  return {
    location: filters.location.trim(),
    category: filters.category.trim(),
    deadlineBefore: filters.deadlineBefore
      ? new Date(filters.deadlineBefore).toISOString()
      : '',
  };
}

export default function NgoPage() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [donations, setDonations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [qtyInput, setQtyInput] = useState({});
  const [volunteerInput, setVolunteerInput] = useState({});
  const [finalQtyInput, setFinalQtyInput] = useState({});
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadData = async (activeFilters = filters) => {
    setLoading(true);
    setError('');
    const errors = [];

    const [donResult, reqResult] = await Promise.allSettled([
      donationApi.list(buildFilterQuery(activeFilters)),
      requestApi.list(),
    ]);

    if (donResult.status === 'fulfilled') {
      setDonations(donResult.value.data);
    } else {
      setDonations([]);
      errors.push(donResult.reason.message);
    }

    if (reqResult.status === 'fulfilled') {
      setRequests(reqResult.value.data);
    } else {
      setRequests([]);
      errors.push(reqResult.reason.message);
    }

    if (errors.length > 0) {
      setError([...new Set(errors)].join(' | '));
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData(INITIAL_FILTERS);
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setBusyKey('search');
    try {
      const res = await donationApi.list(buildFilterQuery(filters));
      setDonations(res.data);
    } catch (err) {
      setDonations([]);
      setError(err.message);
    } finally {
      setBusyKey('');
    }
  };

  const handleClearFilters = async () => {
    setFilters(INITIAL_FILTERS);
    setMessage('');
    setError('');
    setBusyKey('search');
    try {
      const res = await donationApi.list();
      setDonations(res.data);
    } catch (err) {
      setDonations([]);
      setError(err.message);
    } finally {
      setBusyKey('');
    }
  };

  const handleRequestDonation = async (donation) => {
    setError('');
    setMessage('');

    const rawQty = qtyInput[donation.id];
    const qty = Number(rawQty);
    if (!rawQty || !Number.isInteger(qty) || qty <= 0) {
      setError('Enter a positive whole number for the requested quantity.');
      return;
    }
    if (qty > donation.available_qty) {
      setError(`Requested quantity cannot exceed ${donation.available_qty}.`);
      return;
    }

    setBusyKey(`request-${donation.id}`);
    try {
      const res = await requestApi.create(donation.id, qty);
      setQtyInput((prev) => ({ ...prev, [donation.id]: '' }));
      setMessage(
        `Created request #${res.data.id} for ${qty} units from ${donation.donor_name}.`
      );
      await loadData(filters);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyKey('');
    }
  };

  const handleAssignVolunteer = async (requestId) => {
    setError('');
    setMessage('');

    const rawId = volunteerInput[requestId];
    const volunteerId = Number(rawId);
    if (!rawId || !Number.isInteger(volunteerId) || volunteerId <= 0) {
      setError('Enter a valid positive volunteer ID.');
      return;
    }

    setBusyKey(`assign-${requestId}`);
    try {
      const res = await requestApi.assignVolunteer(requestId, volunteerId);
      setVolunteerInput((prev) => ({ ...prev, [requestId]: '' }));
      setMessage(
        `Assigned ${res.data.volunteer_name} (#${res.data.volunteer_id}) to request #${requestId}.`
      );
      await loadData(filters);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyKey('');
    }
  };

  const handleConfirmReceipt = async (requestId) => {
    setError('');
    setMessage('');

    const rawQty = finalQtyInput[requestId];
    if (rawQty === undefined || rawQty === '') {
      setError('Enter the final quantity received (0 or greater).');
      return;
    }
    const finalQty = Number(rawQty);
    if (!Number.isInteger(finalQty) || finalQty < 0) {
      setError('Final quantity must be a whole number (0 or greater).');
      return;
    }

    setBusyKey(`confirm-${requestId}`);
    try {
      const res = await requestApi.confirmReceipt(requestId, finalQty);
      setFinalQtyInput((prev) => ({ ...prev, [requestId]: '' }));
      setMessage(
        `Request #${requestId} completed with final quantity ${res.data.final_qty}.`
      );
      await loadData(filters);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyKey('');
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

      {/* Steps 2 & 3: Discover & Request */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold">Discover Available Food</h2>
          <button
            type="button"
            onClick={() => loadData(filters)}
            disabled={loading}
            className="rounded border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            {loading ? 'Loading...' : 'Refresh'}
          </button>
        </div>

        <form onSubmit={handleSearch} className="mb-4 flex flex-wrap gap-2">
          <input
            type="text"
            placeholder="Filter by location"
            value={filters.location}
            onChange={(e) => setFilters({ ...filters, location: e.target.value })}
            className="rounded border border-slate-300 px-3 py-1.5 text-sm"
          />
          <input
            type="text"
            placeholder="Filter by category"
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            className="rounded border border-slate-300 px-3 py-1.5 text-sm"
          />
          <input
            type="datetime-local"
            title="Deadline before"
            value={filters.deadlineBefore}
            onChange={(e) =>
              setFilters({ ...filters, deadlineBefore: e.target.value })
            }
            className="rounded border border-slate-300 px-3 py-1.5 text-sm"
          />
          <button
            type="submit"
            disabled={busyKey === 'search'}
            className="rounded bg-slate-800 px-4 py-1.5 text-sm font-medium text-white hover:bg-slate-900 disabled:opacity-60"
          >
            {busyKey === 'search' ? 'Searching...' : 'Search'}
          </button>
          <button
            type="button"
            onClick={handleClearFilters}
            disabled={busyKey === 'search'}
            className="rounded border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            Clear
          </button>
        </form>

        {loading ? (
          <p className="text-sm text-slate-500">Loading available donations...</p>
        ) : donations.length === 0 ? (
          <p className="text-sm text-slate-500">No available donations found.</p>
        ) : (
          <div className="space-y-3">
            {donations.map((d) => (
              <div
                key={d.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded border border-slate-200 p-3 text-sm"
              >
                <div>
                  <p className="font-medium">
                    {d.food_category} — {d.available_qty} / {d.total_qty} available
                  </p>
                  <p className="text-slate-600">
                    Donor: {d.donor_name} | {d.pickup_location}
                  </p>
                  <p className="text-xs text-slate-500">
                    Deadline: {formatDate(d.collection_deadline)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    max={d.available_qty}
                    placeholder="Qty"
                    value={qtyInput[d.id] ?? ''}
                    onChange={(e) =>
                      setQtyInput({ ...qtyInput, [d.id]: e.target.value })
                    }
                    className="w-20 rounded border border-slate-300 px-2 py-1 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => handleRequestDonation(d)}
                    disabled={busyKey === `request-${d.id}`}
                    className="rounded bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
                  >
                    {busyKey === `request-${d.id}` ? 'Sending...' : 'Request'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Steps 5 & 7: Track Requests, Assign Volunteer & Confirm Receipt */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="mb-3 text-base font-semibold">My Requests</h2>

        {loading ? (
          <p className="text-sm text-slate-500">Loading requests...</p>
        ) : requests.length === 0 ? (
          <p className="text-sm text-slate-500">No requests submitted yet.</p>
        ) : (
          <div className="space-y-3">
            {requests.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded border border-slate-200 p-3 text-sm"
              >
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">
                      Request #{r.id} — {r.food_category} (Donation #{r.donation_id})
                    </p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        STATUS_STYLES[r.status] || 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {r.status}
                    </span>
                  </div>
                  <p className="text-slate-600">
                    Donor: {r.donor_name} | NGO: {r.ngo_name} | Volunteer:{' '}
                    {r.volunteer_name
                      ? `${r.volunteer_name} (#${r.volunteer_id})`
                      : 'Unassigned'}
                  </p>
                  <p className="text-slate-600">
                    Pickup: {r.pickup_location} | Requested: {r.requested_qty}
                    {r.final_qty !== null ? ` | Final: ${r.final_qty}` : ''}
                    {` | Donation status: ${r.donation_status}`}
                  </p>
                  <p className="text-xs text-slate-500">
                    Deadline: {formatDate(r.collection_deadline)}
                    {r.collected_at ? ` | Collected: ${formatDate(r.collected_at)}` : ''}
                    {r.completed_at ? ` | Completed: ${formatDate(r.completed_at)}` : ''}
                  </p>
                </div>

                {/* Step 5: Assign or reassign volunteer only when APPROVED */}
                {r.status === 'APPROVED' && (
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="number"
                      min="1"
                      placeholder="Volunteer ID"
                      value={volunteerInput[r.id] ?? ''}
                      onChange={(e) =>
                        setVolunteerInput({
                          ...volunteerInput,
                          [r.id]: e.target.value,
                        })
                      }
                      className="w-28 rounded border border-slate-300 px-2 py-1 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleAssignVolunteer(r.id)}
                      disabled={busyKey === `assign-${r.id}`}
                      className="rounded bg-blue-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                    >
                      {busyKey === `assign-${r.id}`
                        ? 'Assigning...'
                        : r.volunteer_id
                          ? 'Reassign Volunteer'
                          : 'Assign Volunteer'}
                    </button>
                  </div>
                )}

                {/* Step 7: Confirm receipt only when COLLECTED */}
                {r.status === 'COLLECTED' && (
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      placeholder="Final Qty"
                      value={finalQtyInput[r.id] ?? ''}
                      onChange={(e) =>
                        setFinalQtyInput({
                          ...finalQtyInput,
                          [r.id]: e.target.value,
                        })
                      }
                      className="w-24 rounded border border-slate-300 px-2 py-1 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleConfirmReceipt(r.id)}
                      disabled={busyKey === `confirm-${r.id}`}
                      className="rounded bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
                    >
                      {busyKey === `confirm-${r.id}`
                        ? 'Confirming...'
                        : 'Confirm Receipt'}
                    </button>
                  </div>
                )}

                {r.status === 'PENDING' && (
                  <span className="text-xs text-amber-700">
                    Waiting for donor approval
                  </span>
                )}
                {r.status === 'REJECTED' && (
                  <span className="text-xs text-rose-700">
                    Rejected by donor
                  </span>
                )}
                {r.status === 'COMPLETED' && (
                  <span className="text-xs text-emerald-700">
                    Receipt confirmed
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
