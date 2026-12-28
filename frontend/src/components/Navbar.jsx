import { Link, NavLink, useNavigate } from "react-router-dom";

const ROLE_LINKS = {
  DONOR: { to: "/donor", label: "Donor" },
  NGO: { to: "/ngo", label: "NGO" },
  VOLUNTEER: { to: "/volunteer", label: "Volunteer" },
};

const ROLE_BADGE_STYLES = {
  DONOR: "bg-emerald-100 text-emerald-800",
  NGO: "bg-blue-100 text-blue-800",
  VOLUNTEER: "bg-indigo-100 text-indigo-800",
};

function navClass({ isActive }) {
  return `rounded-md px-3 py-1.5 text-sm font-medium ${
    isActive ? "bg-emerald-600 text-white" : "text-slate-600 hover:bg-slate-100"
  }`;
}

export default function Navbar({ user, authLoading, onLogout }) {
  const navigate = useNavigate();
  const roleLink = user ? ROLE_LINKS[user.role] : null;
  const homePath =
    user?.role === "NGO" ? "/listings" : roleLink ? roleLink.to : "/";

  const handleLogoutClick = () => {
    onLogout();
    navigate("/", { replace: true });
  };

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex flex-wrap items-center gap-4">
          <Link to={homePath} className="text-lg font-bold text-emerald-700">
            FreshRoute
          </Link>

          <nav className="flex flex-wrap items-center gap-1.5">
            {user ? (
              <>
                {roleLink && (
                  <NavLink to={roleLink.to} className={navClass}>
                    {roleLink.label}
                  </NavLink>
                )}
                {user.role === "NGO" && (
                  <NavLink to="/listings" className={navClass}>
                    Listings
                  </NavLink>
                )}

                <NavLink to="/notifications" className={navClass}>
                  Notifications
                </NavLink>
                <NavLink to="/" end className={navClass}>
                  Account
                </NavLink>
              </>
            ) : (
              <NavLink to="/" end className={navClass}>
                Login / Register
              </NavLink>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-3 text-sm">
          {authLoading ? (
            <span className="text-xs text-slate-500">Checking session...</span>
          ) : user ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium text-slate-800">{user.name}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    ROLE_BADGE_STYLES[user.role] ||
                    "bg-slate-100 text-slate-700"
                  }`}
                >
                  {user.role}
                </span>
                {user.role === "NGO" && !user.is_verified && (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                    Pending
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={handleLogoutClick}
                className="rounded border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                Logout
              </button>
            </>
          ) : (
            <span className="text-xs text-slate-500">Not signed in</span>
          )}
        </div>
      </div>
    </header>
  );
}
