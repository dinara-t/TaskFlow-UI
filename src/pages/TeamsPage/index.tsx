import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { teamService } from "../../services/team-services";
import { formatApiError } from "../../types/api";
import type { Team } from "../../types/team";

export default function TeamsPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const sortedTeams = useMemo(() => {
    return [...teams].sort((a, b) => a.name.localeCompare(b.name));
  }, [teams]);

  async function loadTeams() {
    setErr(null);
    setLoading(true);

    try {
      const data = await teamService.list();
      setTeams(data);
    } catch (error) {
      setErr(formatApiError(error));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function loadInitialTeams() {
      try {
        const data = await teamService.list();

        if (!cancelled) {
          setTeams(data);
        }
      } catch (error) {
        if (!cancelled) {
          setErr(formatApiError(error));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadInitialTeams();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName) {
      setErr("Team name is required");
      return;
    }

    setErr(null);
    setSubmitting(true);

    try {
      await teamService.create({
        name: trimmedName,
        description: description.trim() || null,
      });

      setName("");
      setDescription("");

      await loadTeams();
    } catch (error) {
      setErr(formatApiError(error));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(team: Team) {
    const confirmed = window.confirm(
      `Delete team "${team.name}"? This will also remove its team memberships.`,
    );

    if (!confirmed) return;

    setErr(null);
    setSubmitting(true);

    try {
      await teamService.remove(team.id);
      await loadTeams();
    } catch (error) {
      setErr(formatApiError(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-5">
      <div className="flex flex-col gap-3 rounded-2xl bg-white p-6 ring-1 ring-brown/10 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-text">Teams</h1>
          <p className="mt-1 text-sm text-gray-text/70">
            Create workspaces for projects, tasks, comments and future
            notifications.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleCreate}
        className="grid gap-3 rounded-2xl bg-white p-5 ring-1 ring-brown/10 md:grid-cols-[1fr_2fr_auto]"
      >
        <label className="block">
          <div className="mb-1 text-sm text-gray-text/80">Team name</div>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. TaskFlow Demo Team"
            className="w-full rounded-xl bg-white px-3 py-2 text-gray-text ring-1 ring-brown/12 focus-ring"
          />
        </label>

        <label className="block">
          <div className="mb-1 text-sm text-gray-text/80">Description</div>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional team description"
            className="w-full rounded-xl bg-white px-3 py-2 text-gray-text ring-1 ring-brown/12 focus-ring"
          />
        </label>

        <div className="flex items-end">
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-orange px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {submitting ? "Creating…" : "Create team"}
          </button>
        </div>
      </form>

      {err ? (
        <div className="whitespace-pre-line rounded-xl bg-rose-500/10 p-3 text-sm text-rose-700 ring-1 ring-rose-200">
          {err}
        </div>
      ) : null}

      {loading ? (
        <div className="rounded-2xl bg-white p-6 text-sm text-gray-text/70 ring-1 ring-brown/10">
          Loading teams…
        </div>
      ) : (
        <div className="grid gap-3">
          {sortedTeams.map((team) => (
            <div
              key={team.id}
              className="flex flex-col gap-4 rounded-2xl bg-white p-5 ring-1 ring-brown/10 md:flex-row md:items-center md:justify-between"
            >
              <div>
                <div className="text-lg font-semibold text-gray-text">
                  {team.name}
                </div>
                <div className="mt-1 text-sm text-gray-text/70">
                  {team.description || "No description"}
                </div>
                <div className="mt-2 flex flex-wrap gap-2 text-xs text-gray-text/60">
                  <span>ID: {team.id}</span>
                  <span>Role: {team.currentUserRole}</span>
                  <span>Members: {team.memberCount}</span>
                  <span>Owner: {team.ownerEmail}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Link
                  to={`/projects?teamId=${team.id}`}
                  className="rounded-xl bg-orange px-3 py-2 text-sm font-semibold text-white"
                >
                  View projects
                </Link>

                {team.currentUserRole === "OWNER" ? (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void handleDelete(team)}
                    className="rounded-xl bg-rose-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
                  >
                    Delete
                  </button>
                ) : null}
              </div>
            </div>
          ))}

          {!sortedTeams.length ? (
            <div className="rounded-2xl bg-gray-input/35 p-6 text-sm text-gray-text/70 ring-1 ring-brown/10">
              No teams yet. Create your first team above.
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}