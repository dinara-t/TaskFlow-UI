import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "./hooks/useAuth";

function navClass({ isActive }: { isActive: boolean }) {
  return [
    "rounded-xl px-3 py-2 text-sm font-medium transition",
    isActive
      ? "bg-orange text-white"
      : "text-gray-text/80 hover:bg-gray-input/60",
  ].join(" ");
}

export default function Layout() {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <div className="min-h-screen bg-cream px-4 py-6 text-gray-text">
      <div className="mx-auto grid max-w-6xl gap-6">
        <header className="flex flex-col gap-4 rounded-2xl bg-white p-4 ring-1 ring-brown/10 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-xl font-bold text-gray-text">TaskFlow</div>
            <div className="text-sm text-gray-text/60">
              Team task management platform
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-2">
            {isAuthenticated ? (
              <>
              <NavLink to="/teams" className={navClass}>
  Teams
</NavLink>

<NavLink to="/tasks" className={navClass}>
  Tasks
</NavLink>
                <NavLink to="/projects" className={navClass}>
                  Projects
                </NavLink>
                <NavLink to="/categories" className={navClass}>
                  Categories
                </NavLink>

                <div className="ml-2 text-sm text-gray-text/70">
                  {user?.name}
                </div>

                <button
                  onClick={logout}
                  className="rounded-xl px-3 py-2 text-sm font-medium text-rose-700 ring-1 ring-rose-200"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={navClass}>
                  Login
                </NavLink>
                <NavLink to="/register" className={navClass}>
                  Register
                </NavLink>
              </>
            )}
          </nav>
        </header>

        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
}