import { NavLink } from 'react-router-dom';

const links = [
  { to: '/', label: 'Auth' },
  { to: '/donor', label: 'Donor' },
  { to: '/ngo', label: 'NGO' },
  { to: '/volunteer', label: 'Volunteer' },
  { to: '/notifications', label: 'Notifications' },
];

export default function Navbar() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <span className="text-lg font-bold text-emerald-700">FreshRoute</span>
        <nav className="flex gap-2">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `rounded-md px-3 py-1.5 text-sm font-medium ${
                  isActive
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
