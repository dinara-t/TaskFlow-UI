import { useCallback, useEffect, useMemo, useState } from "react";
import type { Category } from "../../types/category";
import { categoryService } from "../../services/category-services";
import { formatApiError } from "../../types/api";
import Button from "../../components/Button/Button";
import Input from "../../components/Form/Input";
import Modal from "../../components/Modal/Modal";
import { minLen } from "../../utils/validators";
import { useActiveTeam } from "../../hooks/useActiveTeam";

export default function CategoriesPage() {
  const { activeTeam, activeTeamId, loading: loadingTeams } = useActiveTeam();
  const [items, setItems] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState("");
  const [editName, setEditName] = useState("");
  const [active, setActive] = useState<Category | null>(null);

  const sorted = useMemo(() => {
    return [...items].sort((a, b) => a.name.localeCompare(b.name));
  }, [items]);

  const load = useCallback(async () => {
    if (activeTeamId === null) {
      setItems([]);
      return;
    }

    setErr(null);
    setLoading(true);

    try {
      const data = await categoryService.list(activeTeamId);
      setItems(data);
    } catch (error) {
      setErr(formatApiError(error));
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [activeTeamId]);

  useEffect(() => {
    setCreateOpen(false);
    setEditOpen(false);
    setActive(null);
    setName("");
    setEditName("");
    void load();
  }, [load]);

  async function create() {
    setErr(null);

    if (activeTeamId === null) {
      setErr("Select an active team before creating a category");
      return;
    }

    if (!minLen(name, 2)) {
      setErr("Name must be longer than 1 character");
      return;
    }

    setSubmitting(true);

    try {
      const created = await categoryService.create({
        name: name.trim(),
        teamId: activeTeamId,
      });
      setItems((previous) => [...previous, created]);
      setName("");
      setCreateOpen(false);
    } catch (error) {
      setErr(formatApiError(error));
    } finally {
      setSubmitting(false);
    }
  }

  function openEdit(category: Category) {
    setActive(category);
    setEditName(category.name);
    setEditOpen(true);
  }

  async function save() {
    if (!active) return;

    setErr(null);

    if (!minLen(editName, 2)) {
      setErr("Name must be longer than 1 character");
      return;
    }

    setSubmitting(true);

    try {
      const updated = await categoryService.update(active.id, {
        name: editName.trim(),
      });
      setItems((previous) =>
        previous.map((category) =>
          category.id === updated.id ? updated : category,
        ),
      );
      setEditOpen(false);
      setActive(null);
    } catch (error) {
      setErr(formatApiError(error));
    } finally {
      setSubmitting(false);
    }
  }

  async function remove(category: Category) {
    const confirmed = window.confirm(`Delete category "${category.name}"?`);
    if (!confirmed) return;

    setErr(null);
    setSubmitting(true);

    try {
      await categoryService.remove(category.id);
      setItems((previous) =>
        previous.filter((item) => item.id !== category.id),
      );
    } catch (error) {
      setErr(formatApiError(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-text">Categories</h1>
          <p className="mt-1 text-sm text-gray-text/70">
            {activeTeam
              ? `Categories for ${activeTeam.name}. Names are unique within this team.`
              : "Choose or create a team before managing categories."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            onClick={() => void load()}
            disabled={loading || activeTeamId === null}
          >
            Refresh
          </Button>
          <Button
            onClick={() => setCreateOpen(true)}
            disabled={activeTeamId === null}
          >
            New Category
          </Button>
        </div>
      </div>

      {err ? (
        <div className="whitespace-pre-line rounded-xl bg-rose-500/10 p-4 text-sm text-rose-700 ring-1 ring-rose-200">
          {err}
        </div>
      ) : null}

      {!loadingTeams && !activeTeam ? (
        <div className="rounded-2xl bg-white p-6 text-sm text-gray-text/70 ring-1 ring-brown/10">
          No active team is available. Go to Teams and create or select one.
        </div>
      ) : null}

      {loading || loadingTeams ? (
        <div className="rounded-xl bg-white p-6 text-sm text-gray-text/70 ring-1 ring-brown/10">
          Loading…
        </div>
      ) : activeTeam ? (
        <div className="grid gap-2">
          {sorted.map((category) => (
            <div
              key={category.id}
              className="flex flex-col gap-3 rounded-2xl bg-white p-4 ring-1 ring-brown/10 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="font-semibold text-gray-text">
                  {category.name}
                </div>
                <div className="mt-1 text-xs text-gray-text/55">
                  Team: {category.teamName}
                </div>
              </div>

              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => openEdit(category)}>
                  Edit
                </Button>
                <Button
                  variant="danger"
                  disabled={submitting}
                  onClick={() => void remove(category)}
                >
                  Delete
                </Button>
              </div>
            </div>
          ))}

          {!sorted.length ? (
            <div className="rounded-2xl bg-gray-input/35 p-6 text-sm text-gray-text/70 ring-1 ring-brown/10">
              No categories yet for {activeTeam.name}.
            </div>
          ) : null}
        </div>
      ) : null}

      <Modal
        open={createOpen}
        title="Create category"
        onClose={() => (submitting ? null : setCreateOpen(false))}
      >
        <div className="grid gap-4">
          <Input
            label="Name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Work"
          />
          <div className="flex justify-end">
            <Button onClick={() => void create()} disabled={submitting}>
              Create
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        open={editOpen}
        title="Edit category"
        onClose={() => {
          if (submitting) return;
          setEditOpen(false);
          setActive(null);
        }}
      >
        <div className="grid gap-4">
          <Input
            label="Name"
            value={editName}
            onChange={(event) => setEditName(event.target.value)}
          />
          <div className="flex justify-end">
            <Button onClick={() => void save()} disabled={submitting}>
              Save
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
