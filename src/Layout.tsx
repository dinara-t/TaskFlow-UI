import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "./hooks/useAuth";
import { useActiveTeam } from "./hooks/useActiveTeam";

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
  const {
    teams,
    activeTeamId,
    loading: teamsLoading,
    setActiveTeamId,
  } = useActiveTeam();

  return (
    <div className="min-h-screen bg-cream px-4 py-6 text-gray-text">
      <div className="mx-auto grid max-w-6xl gap-6">
        <header className="grid gap-4 rounded-2xl bg-white p-4 ring-1 ring-brown/10 lg:grid-cols-[auto_1fr] lg:items-center">
          <div>
            <div className="text-xl font-bold text-gray-text">TaskFlow</div>
            <div className="text-sm text-gray-text/60">
              Team task management platform
            </div>
          </div>

          <div className="flex flex-col gap-3 lg:items-end">
            {isAuthenticated ? (
              <div className="flex w-full flex-wrap items-end justify-between gap-3 lg:justify-end">
                <label className="min-w-56 flex-1 lg:max-w-72 lg:flex-none">
                  <div className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-text/55">
                    Active team
                  </div>
                  <select
                    aria-label="Active team"
                    value={activeTeamId ?? ""}
                    onChange={(event) =>
                      setActiveTeamId(Number(event.target.value))
                    }
                    disabled={teamsLoading || teams.length === 0}
                    className="w-full rounded-xl bg-white px-3 py-2 text-sm text-gray-text ring-1 ring-brown/12 focus-ring disabled:opacity-60"
                  >
                    {teams.length === 0 ? (
                      <option value="">No teams available</option>
                    ) : null}
                    {teams.map((team) => (
                      <option key={team.id} value={team.id}>
                        {team.name}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="text-sm text-gray-text/70">{user?.name}</div>
              </div>
            ) : null}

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
          </div>
        </header>

        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
