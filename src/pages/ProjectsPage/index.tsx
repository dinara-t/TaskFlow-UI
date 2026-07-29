import { useCallback, useEffect, useMemo, useState } from "react";
import { projectService } from "../../services/project-services";
import { formatApiError } from "../../types/api";
import type { Project } from "../../types/project";
import { useActiveTeam } from "../../hooks/useActiveTeam";

export default function ProjectsPage() {
  const { activeTeam, activeTeamId, loading: loadingTeams } = useActiveTeam();
  const [projects, setProjects] = useState<Project[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const sortedProjects = useMemo(() => {
    return [...projects].sort((a, b) => a.name.localeCompare(b.name));
  }, [projects]);

  const canManageProjects =
    activeTeam?.currentUserRole === "OWNER" ||
    activeTeam?.currentUserRole === "ADMIN";

  const reloadProjects = useCallback(async () => {
    if (activeTeamId === null) {
      setProjects([]);
      return;
    }

    setErr(null);
    setLoadingProjects(true);

    try {
      const data = await projectService.listForTeam(activeTeamId);
      setProjects(data);
    } catch (error) {
      setErr(formatApiError(error));
      setProjects([]);
    } finally {
      setLoadingProjects(false);
    }
  }, [activeTeamId]);

  useEffect(() => {
    setName("");
    setDescription("");
    void reloadProjects();
  }, [reloadProjects]);

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault();

    const trimmedName = name.trim();

    if (activeTeamId === null) {
      setErr("Select an active team before creating a project");
      return;
    }

    if (!canManageProjects) {
      setErr("Only team owners and admins can create projects");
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
        teamId: activeTeamId,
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
    if (!canManageProjects) return;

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
            {activeTeam
              ? `Projects for ${activeTeam.name}.`
              : "Choose or create a team before managing projects."}
          </p>
        </div>

        {activeTeam ? (
          <div className="rounded-xl bg-gray-input/35 px-3 py-2 text-sm text-gray-text/70 ring-1 ring-brown/10">
            Your role: {activeTeam.currentUserRole}
          </div>
        ) : null}
      </div>

      {err ? (
        <div className="whitespace-pre-line rounded-xl bg-rose-500/10 p-3 text-sm text-rose-700 ring-1 ring-rose-200">
          {err}
        </div>
      ) : null}

      {!loadingTeams && !activeTeam ? (
        <div className="rounded-2xl bg-white p-6 text-sm text-gray-text/70 ring-1 ring-brown/10">
          No active team is available. Go to Teams and create or select one.
        </div>
      ) : null}

      {activeTeam && canManageProjects ? (
        <form
          onSubmit={handleCreate}
          className="grid gap-3 rounded-2xl bg-white p-5 ring-1 ring-brown/10 md:grid-cols-[1fr_2fr_auto]"
        >
          <label className="block">
            <div className="mb-1 text-sm text-gray-text/80">Project name</div>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Portfolio Build"
              className="w-full rounded-xl bg-white px-3 py-2 text-gray-text ring-1 ring-brown/12 focus-ring"
            />
          </label>

          <label className="block">
            <div className="mb-1 text-sm text-gray-text/80">Description</div>
            <input
              value={description}
              onChange={(event) => setDescription(event.target.value)}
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

      {activeTeam && !canManageProjects ? (
        <div className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-800 ring-1 ring-amber-200">
          You can view this team&apos;s projects. Only owners and admins can
          create or delete them.
        </div>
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
                    Team: {project.teamName || activeTeam?.name || "Unknown"}
                  </span>
                </div>
              </div>

              {canManageProjects ? (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleDelete(project)}
                  className="rounded-xl bg-rose-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
                >
                  Delete
                </button>
              ) : null}
            </div>
          ))}

          {activeTeam && !sortedProjects.length && !loadingProjects ? (
            <div className="rounded-2xl bg-gray-input/35 p-6 text-sm text-gray-text/70 ring-1 ring-brown/10">
              No projects yet for {activeTeam.name}.
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
