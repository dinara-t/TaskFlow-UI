import { useEffect, useMemo, useState } from "react";
import { projectService } from "../../services/project-services";
import type { Project } from "../../types/project";
import { formatApiError } from "../../types/api";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const sortedProjects = useMemo(() => {
    return [...projects].sort((a, b) => a.name.localeCompare(b.name));
  }, [projects]);

  const loadProjects = async () => {
    setErr(null);
    setLoading(true);

    try {
      const data = await projectService.list();
      setProjects(data);
    } catch (e) {
      setErr(formatApiError(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    async function loadInitialProjects() {
      try {
        const data = await projectService.list();

        if (!cancelled) {
          setProjects(data);
        }
      } catch (e) {
        if (!cancelled) {
          setErr(formatApiError(e));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadInitialProjects();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) return;

    await projectService.create({
      name: name.trim(),
      description: description.trim() || null,
    });

    setName("");
    setDescription("");

    await loadProjects();
  };

  const handleDelete = async (id: number) => {
    await projectService.remove(id);
    await loadProjects();
  };

  return (
    <div className="grid gap-4">
      <div>
        <h1 className="text-2xl font-semibold text-gray-text">Projects</h1>
        <p className="mt-1 text-sm text-gray-text/70">
          Group tasks by project to organise larger pieces of work.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="grid gap-3 rounded-2xl bg-gray-input/35 p-4 ring-1 ring-brown/10"
      >
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Project name"
          className="w-full rounded-xl bg-white px-3 py-2 text-gray-text ring-1 ring-brown/12 focus-ring"
        />

        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description"
          className="w-full rounded-xl bg-white px-3 py-2 text-gray-text ring-1 ring-brown/12 focus-ring"
        />

        <button
          type="submit"
          className="rounded-xl bg-orange px-4 py-2 text-sm font-semibold text-white"
        >
          Create project
        </button>
      </form>

      {err ? (
        <div className="whitespace-pre-line rounded-xl bg-rose-500/10 p-4 text-sm text-rose-700 ring-1 ring-rose-200">
          {err}
        </div>
      ) : null}

      {loading ? (
        <div className="rounded-xl bg-white p-6 text-sm text-gray-text/70 ring-1 ring-brown/10">
          Loading…
        </div>
      ) : (
        <ul className="grid gap-3">
          {sortedProjects.map((project) => (
            <li
              key={project.id}
              className="flex items-center justify-between gap-3 rounded-xl bg-white p-4 ring-1 ring-brown/10"
            >
              <div>
                <div className="font-semibold text-gray-text">
                  {project.name}
                </div>
                {project.description ? (
                  <div className="text-sm text-gray-text/70">
                    {project.description}
                  </div>
                ) : null}
              </div>

              <button
                onClick={() => handleDelete(project.id)}
                className="rounded-xl px-3 py-2 text-sm text-rose-700 ring-1 ring-rose-200"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}