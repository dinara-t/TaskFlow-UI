import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { formatApiError } from "../../types/api";

type LocationState = {
  from?: {
    pathname?: string;
  };
};

export default function LoginPage() {
const {
  login,
  isAuthenticated,
  isInitialising,
} = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const state = location.state as LocationState | null;
const from = state?.from?.pathname || "/teams";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (isInitialising) {
  return (
    <div className="mx-auto max-w-md rounded-2xl bg-white p-6 text-center text-sm text-gray-text/70 ring-1 ring-brown/10">
      Restoring your TaskFlow session…
    </div>
  );
}
  if (isAuthenticated) {
  return <Navigate to="/teams" replace />;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setSubmitting(true);

    try {
      await login({
        email: email.trim(),
        password,
      });

      navigate(from, { replace: true });
    } catch (error) {
      setErr(formatApiError(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-md gap-4 rounded-2xl bg-white p-6 ring-1 ring-brown/10">
      <div>
        <h1 className="text-2xl font-semibold text-gray-text">Login</h1>
        <p className="mt-1 text-sm text-gray-text/70">
          Sign in to manage your TaskFlow workspace.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-3">
        <label className="block">
          <div className="mb-1 text-sm text-gray-text/80">Email</div>
          <input
            type="email"
            value={email}
            autoComplete="email"
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl bg-white px-3 py-2 text-gray-text ring-1 ring-brown/12 focus-ring"
          />
        </label>

        <label className="block">
          <div className="mb-1 text-sm text-gray-text/80">Password</div>
          <input
            type="password"
            value={password}
            autoComplete="current-password"
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl bg-white px-3 py-2 text-gray-text ring-1 ring-brown/12 focus-ring"
          />
        </label>

        {err ? (
          <div className="whitespace-pre-line rounded-xl bg-rose-500/10 p-3 text-sm text-rose-700 ring-1 ring-rose-200">
            {err}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="rounded-xl bg-orange px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {submitting ? "Logging in…" : "Login"}
        </button>
      </form>

      <p className="text-sm text-gray-text/70">
        No account?{" "}
        <Link className="font-semibold text-orange" to="/register">
          Register
        </Link>
      </p>
    </div>
  );
}