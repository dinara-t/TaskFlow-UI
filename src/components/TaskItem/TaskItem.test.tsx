import { render, screen, fireEvent } from "@testing-library/react";
import { vi } from "vitest";
import TaskItem from "./TaskItem";
import type { Task } from "../../types/task";

describe("taskItem", () => {
  const task: Task = {
    id: 1,
    title: "Pay bills",
    completed: false,
    archived: false,
    dueDate: "2026-03-10",
    urgency: "HIGH",
    recurrenceDays: 7,
    overdue: false,
    teamId: 1,
    teamName: "Demo Team",
    category: { id: 10, name: "Home", teamId: 1, teamName: "Demo Team" },
    project: null,
  };

  it("renders task title and metadata", () => {
    render(
      <TaskItem
        task={task}
        onToggle={() => {}}
        onEdit={() => {}}
        onArchive={() => {}}
        onDuplicate={() => {}}
      />,
    );

    expect(screen.getByText("Pay bills")).toBeInTheDocument();
    expect(screen.getByText("Home")).toBeInTheDocument();
    expect(screen.getByText("Due 2026-03-10")).toBeInTheDocument();
    expect(screen.getByText("HIGH")).toBeInTheDocument();
    expect(screen.getByText("Every 7d")).toBeInTheDocument();
  });

  it("calls onDuplicate when Duplicate clicked", () => {
    const onDuplicate = vi.fn();
    render(
      <TaskItem
        task={task}
        onToggle={() => {}}
        onEdit={() => {}}
        onArchive={() => {}}
        onDuplicate={onDuplicate}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Duplicate" }));
    expect(onDuplicate).toHaveBeenCalledWith(task);
  });
});
