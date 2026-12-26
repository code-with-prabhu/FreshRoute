import { useEffect, useState } from 'react';
import { donationApi, requestApi } from '../api/freshRouteApi';

export default function NgoPage() {
  const [filters, setFilters] = useState({ location: '', category: '' });
  const [donations, setDonations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [qtyInput, setQtyInput] = useState({});
  const [volunteerInput, setVolunteerInput] = useState({});
  const [finalQtyInput, setFinalQtyInput] = useState({});
  const [message, setMessage] = useState('');

  const fetchDonations = async () => {
    const res = await donationApi.list(filters);
    setDonations(res.data);
  };

  const fetchRequests = async () => {
    const res = await requestApi.list();
    setRequests(res.data);
  };

  useEffect(() => {
    fetchDonations();
    fetchRequests();
  }, []);

  const handleRequestDonation = async (donationId) => {
    const qty = qtyInput[donationId] || 10;
    const res = await requestApi.create(donationId, qty);
    setRequests((prev) => [res.data, ...prev]);
    setMessage(`Requested ${qty} units from Donation #${donationId}`);
  };

  const handleAssignVolunteer = async (requestId) => {
    const volunteerId = volunteerInput[requestId] || 3;
    const res = await requestApi.assignVolunteer(requestId, volunteerId);
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId ? { ...r, volunteer_id: res.data.volunteer_id } : r
      )
    );
    setMessage(`Assigned Volunteer #${res.data.volunteer_id} to Request #${requestId}`);
  };

  const handleConfirmReceipt = async (requestId) => {
    const finalQty = finalQtyInput[requestId] || 10;
    const res = await requestApi.confirmReceipt(requestId, finalQty);
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? { ...r, status: res.data.status, final_qty: res.data.final_qty }
          : r
      )
    );
    setMessage(`Request #${requestId} completed with final qty ${res.data.final_qty}`);
  };

  return (
    <div className="space-y-6">
      {message && (
        <div className="rounded bg-emerald-50 p-3 text-sm text-emerald-800">
          {message}
        </div>
      )}

      {/* Step 2 & 3: Discover & Request */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="mb-3 text-base font-semibold">Discover Available Food</h2>
        <div className="mb-4 flex flex-wrap gap-2">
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
          <button
            onClick={fetchDonations}
            className="rounded bg-slate-800 px-4 py-1.5 text-sm font-medium text-white"
          >
            Search
          </button>
        </div>

        <div className="space-y-3">
          {donations.map((d) => (
            <div
              key={d.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded border border-slate-200 p-3 text-sm"
            >
              <div>
                <p className="font-medium">
                  {d.food_category} ({d.available_qty} available)
                </p>
                <p className="text-slate-600">{d.pickup_location}</p>
                <p className="text-xs text-slate-500">
                  Deadline: {d.collection_deadline}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  placeholder="Qty"
                  value={qtyInput[d.id] || ''}
                  onChange={(e) =>
                    setQtyInput({ ...qtyInput, [d.id]: e.target.value })
                  }
                  className="w-20 rounded border border-slate-300 px-2 py-1 text-sm"
                />
                <button
                  onClick={() => handleRequestDonation(d.id)}
                  className="rounded bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white"
                >
                  Request
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Steps 5 & 7: Assign Volunteer & Confirm Receipt */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="mb-3 text-base font-semibold">My Requests</h2>
        <div className="space-y-3">
          {requests.map((r) => (
            <div
              key={r.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded border border-slate-200 p-3 text-sm"
            >
              <div>
                <p className="font-medium">
                  Request #{r.id} (Donation #{r.donation_id})
                </p>
                <p className="text-slate-600">
                  Requested: {r.requested_qty} | Volunteer: {r.volunteer_id ?? 'Unassigned'} | Status: {r.status}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="number"
                  placeholder="Volunteer ID"
                  value={volunteerInput[r.id] || ''}
                  onChange={(e) =>
                    setVolunteerInput({ ...volunteerInput, [r.id]: e.target.value })
                  }
                  className="w-28 rounded border border-slate-300 px-2 py-1 text-xs"
                />
                <button
                  onClick={() => handleAssignVolunteer(r.id)}
                  className="rounded bg-blue-600 px-2.5 py-1 text-xs font-medium text-white"
                >
                  Assign Volunteer
                </button>

                <input
                  type="number"
                  placeholder="Final Qty"
                  value={finalQtyInput[r.id] || ''}
                  onChange={(e) =>
                    setFinalQtyInput({ ...finalQtyInput, [r.id]: e.target.value })
                  }
                  className="w-24 rounded border border-slate-300 px-2 py-1 text-xs"
                />
                <button
                  onClick={() => handleConfirmReceipt(r.id)}
                  className="rounded bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white"
                >
                  Confirm Receipt
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
