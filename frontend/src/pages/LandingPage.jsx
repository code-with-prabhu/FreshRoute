import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Leaf,
  ArrowRight,
  ShieldCheck,
  Clock,
  Truck,
  CheckCircle2,
  Building2,
  Utensils,
  Users,
  MapPin,
  Lock,
} from "lucide-react";

const ROLE_TABS = {
  donor: {
    label: "Food Donors",
    icon: Utensils,
    headline:
      "Turn end-of-day surplus into verified community meals in under 60 seconds.",
    description:
      "Restaurants, college hostels, caterers, and corporate cafeterias post surplus trays with quantity and pickup windows. Approve requests with one click and never worry about over-allocation.",
    points: [
      "Publish exact meal counts, food type, and pickup deadline",
      "Atomic approval locks quantities so two NGOs never claim the same batch",
      "Instant notifications when a verified volunteer is assigned and on the way",
    ],
  },
  ngo: {
    label: "Verified NGOs",
    icon: Building2,
    headline:
      "Discover live nearby surplus and coordinate pickups without phone-call chaos.",
    description:
      "Browse real-time food availability from trusted donors, request the exact portions your shelter needs, and assign your linked volunteers from a single dashboard.",
    points: [
      "Verified NGO badge builds instant trust with commercial kitchens",
      "Track every request from Pending → Approved → Assigned → Delivered",
      "Confirm final receipt to close the loop and maintain transparent records",
    ],
  },
  volunteer: {
    label: "Pickup Volunteers",
    icon: Truck,
    headline: "Clear pickup assignments, zero guesswork at the handover.",
    description:
      "Linked directly to your NGO, you receive assigned pickups with exact donor details and quantities. Mark food collected on-site so both the donor and NGO stay synced.",
    points: [
      "Dedicated pickup queue showing only your assigned deliveries",
      "One-tap collection status update during handover",
      "Eliminates missed pickups and back-and-forth WhatsApp messages",
    ],
  },
};

const SAMPLE_LISTINGS = [
  {
    title: "45 Veg Thali Meals (Freshly Prepared)",
    donor: "Grand Spice Catering · Sector 4",
    window: "Pickup before 9:30 PM",
    qty: "45 meals left",
    status: "Available",
  },
  {
    title: "30 Boxed Sandwiches & Fruit Packs",
    donor: "TechPark Cafeteria B",
    window: "Pickup before 7:00 PM",
    qty: "18 packs left",
    status: "Partially Claimed",
  },
  {
    title: "60 Portions Steamed Rice & Dal Tadka",
    donor: "Sunrise Hostel Mess",
    window: "Pickup before 10:00 PM",
    qty: "60 portions left",
    status: "Available",
  },
];

export default function LandingPage() {
  const [activeRole, setActiveRole] = useState("donor");
  const currentRole = ROLE_TABS[activeRole];
  const RoleIcon = currentRole.icon;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Minimal Top Navbar: Logo + Login/Register Only */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-sm">
              <Leaf className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">
              Fresh<span className="text-emerald-600">Route</span>
            </span>
          </Link>

          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors shadow-sm"
          >
            Login / Register
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-20 lg:pt-24 lg:pb-28">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
              Good food belongs on plates,{" "}
              <span className="text-emerald-600">not in landfills.</span>
            </h1>

            <p className="mt-5 text-lg text-slate-600 leading-relaxed">
              FreshRoute connects restaurants, hostels, and event kitchens
              directly with verified NGOs and pickup volunteers—replacing
              scattered phone calls with a fast, race-condition-free
              redistribution workflow.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition-colors shadow-sm"
              >
                Get Started Free
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white border border-slate-300 text-slate-700 font-semibold hover:bg-slate-100 transition-colors"
              >
                Sign In to Dashboard
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap gap-6 text-sm text-slate-500">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" /> Verified
                NGOs only
              </span>
              <span className="flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-emerald-600" /> Zero
                double-booking
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-emerald-600" /> Under 60s to list
              </span>
            </div>
          </div>

          {/* Live Surplus Preview Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
                  Live Surplus Feed Preview
                </p>
                <h2 className="text-base font-bold text-slate-900 mt-0.5">
                  Active Donations Ready for Pickup
                </h2>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                3 Open Batches
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {SAMPLE_LISTINGS.map((item) => (
                <div
                  key={item.title}
                  className="p-4 rounded-xl border border-slate-200 hover:border-emerald-300 transition-colors bg-slate-50/60"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-sm text-slate-900">
                      {item.title}
                    </h3>
                    <span className="shrink-0 text-xs font-semibold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                      {item.qty}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> {item.donor}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {item.window}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Impact Metrics Strip */}
      <section className="bg-slate-900 text-white py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <p className="text-3xl font-extrabold text-emerald-400">12,400+</p>
            <p className="text-sm text-slate-300 mt-1">Meals Rerouted</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold text-emerald-400">85+</p>
            <p className="text-sm text-slate-300 mt-1">Active Kitchen Donors</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold text-emerald-400">34</p>
            <p className="text-sm text-slate-300 mt-1">Verified Partner NGOs</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold text-emerald-400">28 min</p>
            <p className="text-sm text-slate-300 mt-1">
              Avg. Pickup Turnaround
            </p>
          </div>
        </div>
      </section>

      {/* The Problem We Solve */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-sm font-semibold uppercase tracking-wider text-emerald-600">
            The Problem
          </p>
          <h2 className="text-3xl font-bold text-slate-900 mt-2">
            Why edible surplus still gets thrown away every night
          </h2>
          <p className="text-slate-600 mt-3">
            Food waste is rarely a supply problem—it is a last-mile coordination
            problem.
          </p>
        </div>

        <div className="mt-12 grid md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
              <Clock className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-slate-900">
              Short Shelf-Life Windows
            </h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Cooked food has a 2–4 hour window before it spoils. Manual phone
              calls and group chats are too slow to match donors with available
              shelters in time.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mb-4">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-slate-900">
              Double-Booking &amp; No-Shows
            </h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              When two groups claim the same donation—or nobody confirms who is
              picking it up—volunteers waste fuel and kitchens stop donating
              altogether.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-slate-900">
              Zero Handover Visibility
            </h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              FreshRoute enforces verified NGO onboarding, atomic quantity
              locks, and step-by-step status tracking from kitchen counter to
              shelter table.
            </p>
          </div>
        </div>
      </section>

      {/* Role-Based Interactive Section */}
      <section className="bg-white border-y border-slate-200 py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-sm font-semibold uppercase tracking-wider text-emerald-600">
              Built for Every Role
            </p>
            <h2 className="text-3xl font-bold text-slate-900 mt-2">
              One platform, three tailored workspaces
            </h2>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {Object.entries(ROLE_TABS).map(([key, tab]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveRole(key)}
                className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  activeRole === key
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="mt-10 bg-slate-50 border border-slate-200 rounded-2xl p-8 md:p-10 grid md:grid-cols-5 gap-8 items-center">
            <div className="md:col-span-3">
              <div className="inline-flex items-center gap-2 text-emerald-700 font-semibold text-sm mb-3">
                <RoleIcon className="w-5 h-5" />
                {currentRole.label}
              </div>
              <h3 className="text-2xl font-bold text-slate-900">
                {currentRole.headline}
              </h3>
              <p className="mt-3 text-slate-600 leading-relaxed">
                {currentRole.description}
              </p>
            </div>

            <ul className="md:col-span-2 space-y-3">
              {currentRole.points.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 bg-white p-3.5 rounded-xl border border-slate-200 text-sm text-slate-700"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* How It Works (3-Step Summary) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-sm font-semibold uppercase tracking-wider text-emerald-600">
            How It Works
          </p>
          <h2 className="text-3xl font-bold text-slate-900 mt-2">
            From surplus kitchen tray to community meal in 3 steps
          </h2>
        </div>

        <div className="mt-12 grid md:grid-cols-3 gap-8">
          {[
            {
              step: "01",
              title: "Donor Lists Surplus",
              desc: "Post available meal count, food details, and pickup window in seconds.",
            },
            {
              step: "02",
              title: "NGO Requests & Donor Approves",
              desc: "Verified NGOs claim portions; atomic locking deducts inventory safely.",
            },
            {
              step: "03",
              title: "Volunteer Picks Up & NGO Confirms",
              desc: "Assigned volunteer collects the batch and the NGO confirms final delivery.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="relative bg-white p-6 rounded-2xl border border-slate-200"
            >
              <span className="text-4xl font-black text-emerald-100">
                {item.step}
              </span>
              <h3 className="text-lg font-bold text-slate-900 mt-2">
                {item.title}
              </h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA & Footer */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
        <div className="bg-emerald-600 rounded-3xl p-8 sm:p-12 text-center text-white">
          <h2 className="text-3xl font-extrabold">
            Ready to rescue surplus food in your city?
          </h2>
          <p className="mt-3 text-emerald-100 max-w-xl mx-auto">
            Create an account as a Donor, NGO, or Volunteer and start
            coordinating verified pickups today.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-4">
            <Link
              to="/register"
              className="px-6 py-3 rounded-xl bg-white text-emerald-700 font-bold hover:bg-emerald-50 transition-colors"
            >
              Create Free Account
            </Link>
            <Link
              to="/login"
              className="px-6 py-3 rounded-xl bg-emerald-700 text-white font-semibold hover:bg-emerald-800 transition-colors border border-emerald-500"
            >
              Login
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span className="font-semibold text-slate-700">FreshRoute</span>
          <span>
            Surplus Food Redistribution Network · Built on AWS 3-Tier
            Architecture
          </span>
        </div>
      </footer>
    </div>
  );
}
