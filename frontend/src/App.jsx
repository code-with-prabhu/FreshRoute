import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { authApi } from "./api/freshrouteApi";
import Navbar from "./components/Navbar";
import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/AuthPage";
import DonorPage from "./pages/DonorPage";
import NgoPage from "./pages/NgoPage";
import VolunteerPage from "./pages/VolunteerPage";
import NotificationsPage from "./pages/NotificationsPage";
import ListingsPage from "./pages/ListingsPage";

function getRoleHome(role) {
  switch (role?.toLowerCase()) {
    case "donor":
      return "/donor";
    case "ngo":
      return "/ngo";
    case "volunteer":
      return "/volunteer";
    default:
      return "/listings";
  }
}

function AppContent({ user, authLoading, onAuthSuccess, onLogout }) {
  const location = useLocation();
  const isLandingPage = location.pathname === "/";

  const authElement = (
    <AuthPage
      user={user}
      authLoading={authLoading}
      onAuthSuccess={onAuthSuccess}
      onLogout={onLogout}
    />
  );

  // Bonus feature: send logged-in users straight to their dashboard when visiting "/"
  const landingElement = authLoading ? (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500 text-sm">
      Loading FreshRoute...
    </div>
  ) : user ? (
    <Navigate to={getRoleHome(user.role)} replace />
  ) : (
    <LandingPage />
  );

  return (
    <>
      {!isLandingPage && (
        <Navbar user={user} authLoading={authLoading} onLogout={onLogout} />
      )}

      <main className={isLandingPage ? "" : "mx-auto max-w-5xl px-4 py-6"}>
        <Routes>
          <Route path="/" element={landingElement} />
          <Route path="/auth" element={authElement} />
          <Route path="/login" element={<Navigate to="/auth" replace />} />
          <Route path="/register" element={<Navigate to="/auth" replace />} />
          <Route path="/donor" element={<DonorPage />} />
          <Route path="/ngo" element={<NgoPage />} />
          <Route path="/volunteer" element={<VolunteerPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/listings" element={<ListingsPage />} />
        </Routes>
      </main>
    </>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("freshroute_token");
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
          localStorage.removeItem("freshroute_token");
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
    localStorage.setItem("freshroute_token", token);
    setUser(activeUser);
  };

  const handleLogout = () => {
    localStorage.removeItem("freshroute_token");
    setUser(null);
  };

  return (
    <BrowserRouter>
      <AppContent
        user={user}
        authLoading={authLoading}
        onAuthSuccess={handleAuthSuccess}
        onLogout={handleLogout}
      />
    </BrowserRouter>
  );
}
