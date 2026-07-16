import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

export default function ProtectedRoute() {
  const {
    isAuthenticated,
    isInitialising,
  } = useAuth();

  const location = useLocation();

  if (isInitialising) {
    return (
      <div className="rounded-2xl bg-white p-6 text-center text-sm text-gray-text/70 ring-1 ring-brown/10">
        Restoring your TaskFlow session…
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  return <Outlet />;
}