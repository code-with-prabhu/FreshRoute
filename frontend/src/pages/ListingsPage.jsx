import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { donationApi, requestApi } from '../api/freshrouteApi';

const INITIAL_FILTERS = {
  location: '',
  category: '',
  deadlineBefore: '',
};

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
}

function getTimeLeftLabel(deadline) {
  const diffMs = new Date(deadline).getTime() - Date.now();
  if (Number.isNaN(diffMs) || diffMs <= 0) return { text: 'Expired', urgent: true };
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  if (hours < 4) {
    return { text: `${hours}h ${mins}m left`, urgent: true };
  }
  return { text: `${hours}h left`, urgent: false };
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

export default function ListingsPage() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [donations, setDonations] = useState([]);
  const [qtyInput, setQtyInput] = useState({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadListings = async (activeFilters = filters) => {
    setLoading(true);
    setError('');
    try {
      const res = await donationApi.list(buildFilterQuery(activeFilters));
      setDonations(res.data);
    } catch (err) {
      setDonations([]);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadListings(INITIAL_FILTERS);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    setMessage('');
    loadListings(filters);
  };

  const handleClear = () => {
    setFilters(INITIAL_FILTERS);
    setMessage('');
    loadListings(INITIAL_FILTERS);
  };

  const handleRequest = async (donation) => {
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

    setBusyId(donation.id);
    try {
      const res = await requestApi.create(donation.id, qty);
      setQtyInput((prev) => ({ ...prev, [donation.id]: '' }));
      setMessage(
        `Request #${res.data.id} sent to ${donation.donor_name} for ${qty} units.`
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Available Donor Listings
          </h1>
          <p className="text-sm text-slate-600">
            Browse surplus food currently open for pickup and request what your NGO needs.
          </p>
        </div>
        <Link
          to="/ngo"
          className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          View My Requests
        </Link>
      </div>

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

      {/* Filter Bar */}
      <form
        onSubmit={handleSearch}
        className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-white p-4"
      >
        <input
          type="text"
          placeholder="Location (e.g. Cuttack)"
          value={filters.location}
          onChange={(e) => setFilters({ ...filters, location: e.target.value })}
          className="flex-1 rounded border border-slate-300 px-3 py-1.5 text-sm min-w-40"
        />
        <input
          type="text"
          placeholder="Food category (e.g. Bakery)"
          value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value })}
          className="flex-1 rounded border border-slate-300 px-3 py-1.5 text-sm min-w-40"
        />
        <input
          type="datetime-local"
          title="Collection deadline before"
          value={filters.deadlineBefore}
          onChange={(e) =>
            setFilters({ ...filters, deadlineBefore: e.target.value })
          }
          className="rounded border border-slate-300 px-3 py-1.5 text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded bg-slate-800 px-4 py-1.5 text-sm font-medium text-white hover:bg-slate-900 disabled:opacity-60"
        >
          Search
        </button>
        <button
          type="button"
          onClick={handleClear}
          disabled={loading}
          className="rounded border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          Clear
        </button>
      </form>

      {/* Listings Grid */}
      {loading ? (
        <p className="text-sm text-slate-500">Loading donor listings...</p>
      ) : donations.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No available donor listings match your filters right now.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {donations.map((d) => {
            const timeLeft = getTimeLeftLabel(d.collection_deadline);
            return (
              <article
                key={d.id}
                className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                        {d.food_category}
                      </span>
                      <h2 className="mt-1.5 text-base font-semibold text-slate-900">
                        {d.donor_name}
                      </h2>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        timeLeft.urgent
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {timeLeft.text}
                    </span>
                  </div>

                  <dl className="space-y-1 text-sm text-slate-600">
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Pickup location</dt>
                      <dd className="font-medium text-slate-800">{d.pickup_location}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Available quantity</dt>
                      <dd className="font-medium text-slate-800">
                        {d.available_qty} / {d.total_qty}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Collect before</dt>
                      <dd className="text-xs text-slate-700">
                        {formatDate(d.collection_deadline)}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
                  <input
                    type="number"
                    min="1"
                    max={d.available_qty}
                    placeholder={`Qty (max ${d.available_qty})`}
                    value={qtyInput[d.id] ?? ''}
                    onChange={(e) =>
                      setQtyInput({ ...qtyInput, [d.id]: e.target.value })
                    }
                    className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => handleRequest(d)}
                    disabled={busyId === d.id}
                    className="shrink-0 rounded bg-emerald-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
                  >
                    {busyId === d.id ? 'Sending...' : 'Request'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
