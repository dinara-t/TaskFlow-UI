import { render, screen } from "@testing-library/react";
import TaskList from "./TaskList";
import { vi } from "vitest";

describe("taskList", () => {
  it("shows empty state when there are no tasks", () => {
    render(
      <TaskList
        tasks={[]}
        onToggle={() => {}}
        onEdit={() => {}}
        onArchive={() => {}}
        onDuplicate={() => {}}
      />,
    );
    expect(screen.getByText("No tasks found")).toBeInTheDocument();
  });

  it("renders a task item for each task", () => {
    const tasks = [
      {
        id: 1,
        title: "One",
        completed: false,
        archived: false,
        dueDate: null,
        urgency: null,
        recurrenceDays: null,
        overdue: false,
        teamId: 1,
        teamName: "Demo Team",
        category: null,
        project: null,
      },
      {
        id: 2,
        title: "Two",
        completed: true,
        archived: false,
        dueDate: null,
        urgency: null,
        recurrenceDays: null,
        overdue: false,
        teamId: 1,
        teamName: "Demo Team",
        category: null,
         project: null,
      },
    ];
    render(
      <TaskList
        tasks={tasks}
        onToggle={vi.fn()}
        onEdit={vi.fn()}
        onArchive={vi.fn()}
        onDuplicate={vi.fn()}
      />,
    );

    expect(screen.getByText("One")).toBeInTheDocument();
    expect(screen.getByText("Two")).toBeInTheDocument();
  });
});
