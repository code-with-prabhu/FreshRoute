import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { authApi } from './api/freshrouteApi';
import Navbar from './components/Navbar';
import AuthPage from './pages/AuthPage';
import DonorPage from './pages/DonorPage';
import NgoPage from './pages/NgoPage';
import VolunteerPage from './pages/VolunteerPage';
import NotificationsPage from './pages/NotificationsPage';
import ListingsPage from './pages/ListingsPage';
export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('freshroute_token');
    if (!token) {
      setAuthLoading(false);
      return;
    }

    let cancelled = false;
    authApi
      .getMe()
      .then((res) => {
        if (!cancelled) {
          setUser(res.data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          localStorage.removeItem('freshroute_token');
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setAuthLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleAuthSuccess = (activeUser, token) => {
    localStorage.setItem('freshroute_token', token);
    setUser(activeUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('freshroute_token');
    setUser(null);
  };

  return (
    <BrowserRouter>
      <Navbar
        user={user}
        authLoading={authLoading}
        onLogout={handleLogout}
      />
      <main className="mx-auto max-w-5xl px-4 py-6">
        <Routes>
          <Route
            path="/"
            element={
              <AuthPage
                user={user}
                authLoading={authLoading}
                onAuthSuccess={handleAuthSuccess}
                onLogout={handleLogout}
              />
            }
          />
          <Route path="/donor" element={<DonorPage />} />
          <Route path="/ngo" element={<NgoPage />} />
          <Route path="/volunteer" element={<VolunteerPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/listings" element={<ListingsPage />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}
