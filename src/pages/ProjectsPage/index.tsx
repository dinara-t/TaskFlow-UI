import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { projectService } from "../../services/project-services";
import { teamService } from "../../services/team-services";
import { formatApiError } from "../../types/api";
import type { Project } from "../../types/project";
import type { Team } from "../../types/team";

export default function ProjectsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [teams, setTeams] = useState<Team[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState<number | "">("");
  const [projects, setProjects] = useState<Project[]>([]);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const [loadingTeams, setLoadingTeams] = useState(true);
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const selectedTeam = useMemo(() => {
    if (selectedTeamId === "") return null;
    return teams.find((team) => team.id === selectedTeamId) ?? null;
  }, [selectedTeamId, teams]);

  const sortedProjects = useMemo(() => {
    return [...projects].sort((a, b) => a.name.localeCompare(b.name));
  }, [projects]);

  useEffect(() => {
    let cancelled = false;

    async function loadTeams() {
      setErr(null);
      setLoadingTeams(true);

      try {
        const data = await teamService.list();

        if (cancelled) return;

        setTeams(data);

        const teamIdFromUrl = Number(searchParams.get("teamId"));
        const matchingUrlTeam = data.find((team) => team.id === teamIdFromUrl);

        if (matchingUrlTeam) {
          setSelectedTeamId(matchingUrlTeam.id);
          return;
        }

        if (data.length > 0) {
          setSelectedTeamId(data[0].id);
          setSearchParams({ teamId: String(data[0].id) }, { replace: true });
        }
      } catch (error) {
        if (!cancelled) {
          setErr(formatApiError(error));
        }
      } finally {
        if (!cancelled) {
          setLoadingTeams(false);
        }
      }
    }

    void loadTeams();

    return () => {
      cancelled = true;
    };
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    let cancelled = false;

    async function loadProjectsForTeam(teamId: number) {
      setErr(null);
      setLoadingProjects(true);

      try {
        const data = await projectService.listForTeam(teamId);

        if (!cancelled) {
          setProjects(data);
        }
      } catch (error) {
        if (!cancelled) {
          setErr(formatApiError(error));
          setProjects([]);
        }
      } finally {
        if (!cancelled) {
          setLoadingProjects(false);
        }
      }
    }

    if (selectedTeamId === "") {
      setProjects([]);
      return;
    }

    void loadProjectsForTeam(selectedTeamId);

    return () => {
      cancelled = true;
    };
  }, [selectedTeamId]);

  async function reloadProjects() {
    if (selectedTeamId === "") return;

    setErr(null);
    setLoadingProjects(true);

    try {
      const data = await projectService.listForTeam(selectedTeamId);
      setProjects(data);
    } catch (error) {
      setErr(formatApiError(error));
    } finally {
      setLoadingProjects(false);
    }
  }

  function handleTeamChange(value: string) {
    const parsed = Number(value);

    if (!Number.isFinite(parsed)) {
      setSelectedTeamId("");
      setSearchParams({}, { replace: true });
      return;
    }

    setSelectedTeamId(parsed);
    setSearchParams({ teamId: String(parsed) }, { replace: true });
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();

    const trimmedName = name.trim();

    if (selectedTeamId === "") {
      setErr("Select a team before creating a project");
      return;
    }

    if (!trimmedName) {
      setErr("Project name is required");
      return;
    }

    setErr(null);
    setSubmitting(true);

    try {
      await projectService.create({
        name: trimmedName,
        description: description.trim() || null,
        teamId: selectedTeamId,
      });

      setName("");
      setDescription("");

      await reloadProjects();
    } catch (error) {
      setErr(formatApiError(error));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(project: Project) {
    const confirmed = window.confirm(`Delete project "${project.name}"?`);

    if (!confirmed) return;

    setErr(null);
    setSubmitting(true);

    try {
      await projectService.remove(project.id);
      await reloadProjects();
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
          <h1 className="text-2xl font-semibold text-gray-text">Projects</h1>
          <p className="mt-1 text-sm text-gray-text/70">
            Projects now belong to teams. Select a team before creating or
            viewing projects.
          </p>
        </div>

        <label className="block min-w-64">
          <div className="mb-1 text-sm text-gray-text/80">Team</div>
          <select
            value={selectedTeamId}
            onChange={(e) => handleTeamChange(e.target.value)}
            disabled={loadingTeams || teams.length === 0}
            className="w-full rounded-xl bg-white px-3 py-2 text-gray-text ring-1 ring-brown/12 focus-ring disabled:opacity-60"
          >
            {teams.length === 0 ? <option value="">No teams</option> : null}
            {teams.map((team) => (
              <option key={team.id} value={team.id}>
                {team.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {err ? (
        <div className="whitespace-pre-line rounded-xl bg-rose-500/10 p-3 text-sm text-rose-700 ring-1 ring-rose-200">
          {err}
        </div>
      ) : null}

      {!loadingTeams && teams.length === 0 ? (
        <div className="rounded-2xl bg-white p-6 text-sm text-gray-text/70 ring-1 ring-brown/10">
          No teams yet. Go to the Teams page and create your first team before
          adding projects.
        </div>
      ) : null}

      {selectedTeam ? (
        <form
          onSubmit={handleCreate}
          className="grid gap-3 rounded-2xl bg-white p-5 ring-1 ring-brown/10 md:grid-cols-[1fr_2fr_auto]"
        >
          <label className="block">
            <div className="mb-1 text-sm text-gray-text/80">Project name</div>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Portfolio Build"
              className="w-full rounded-xl bg-white px-3 py-2 text-gray-text ring-1 ring-brown/12 focus-ring"
            />
          </label>

          <label className="block">
            <div className="mb-1 text-sm text-gray-text/80">Description</div>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional project description"
              className="w-full rounded-xl bg-white px-3 py-2 text-gray-text ring-1 ring-brown/12 focus-ring"
            />
          </label>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-orange px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {submitting ? "Creating…" : "Create project"}
            </button>
          </div>
        </form>
      ) : null}

      {loadingTeams || loadingProjects ? (
        <div className="rounded-2xl bg-white p-6 text-sm text-gray-text/70 ring-1 ring-brown/10">
          Loading projects…
        </div>
      ) : (
        <div className="grid gap-3">
          {sortedProjects.map((project) => (
            <div
              key={project.id}
              className="flex flex-col gap-4 rounded-2xl bg-white p-5 ring-1 ring-brown/10 md:flex-row md:items-center md:justify-between"
            >
              <div>
                <div className="text-lg font-semibold text-gray-text">
                  {project.name}
                </div>
                <div className="mt-1 text-sm text-gray-text/70">
                  {project.description || "No description"}
                </div>
                <div className="mt-2 flex flex-wrap gap-2 text-xs text-gray-text/60">
                  <span>ID: {project.id}</span>
                  <span>
                    Team: {project.teamName || selectedTeam?.name || "Unknown"}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleDelete(project)}
                className="rounded-xl bg-rose-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                Delete
              </button>
            </div>
          ))}

          {selectedTeam && !sortedProjects.length ? (
            <div className="rounded-2xl bg-gray-input/35 p-6 text-sm text-gray-text/70 ring-1 ring-brown/10">
              No projects yet for {selectedTeam.name}.
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}