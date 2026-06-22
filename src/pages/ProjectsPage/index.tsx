import { useEffect, useState } from "react";
import { projectService } from "../../services/project-services";
import type { Project } from "../../types/project";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const loadProjects = async () => {
    const data = await projectService.list();
    setProjects(data);
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();

    await projectService.create({
      name,
      description,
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
    <div>
      <h1>Projects</h1>

      <form onSubmit={handleCreate}>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Project name"
        />

        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description"
        />

        <button type="submit">Create</button>
      </form>

      <ul>
        {projects.map((project) => (
          <li key={project.id}>
            <strong>{project.name}</strong>
            {project.description && <> — {project.description}</>}

            <button onClick={() => handleDelete(project.id)}>
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}