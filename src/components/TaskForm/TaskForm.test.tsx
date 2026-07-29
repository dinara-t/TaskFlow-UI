import { render, screen, fireEvent } from "@testing-library/react";
import { vi } from "vitest";
import TaskForm from "./TaskForm";

describe("taskForm", () => {
  const categories = [
    { id: 10, name: "Work", teamId: 1, teamName: "Demo Team" },
    { id: 11, name: "Home", teamId: 1, teamName: "Demo Team" },
  ];

  const projects = [
    { id: 20, name: "Portfolio", description: "TaskFlow upgrade" },
  ];

  it("shows validation error for short title", () => {
    const onSubmit = vi.fn();

    render(
      <TaskForm
        mode="create"
        teamId={1}
        categories={categories}
        projects={projects}
        onSubmit={onSubmit}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Create" }));

    expect(
      screen.getByText("Title must be longer than 1 character"),
    ).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("submits a trimmed title and default categoryId", () => {
    const onSubmit = vi.fn();

    render(
      <TaskForm
        mode="create"
        teamId={1}
        categories={categories}
        projects={projects}
        onSubmit={onSubmit}
      />,
    );

    fireEvent.change(screen.getByLabelText("Title"), {
      target: { value: "  Buy milk  " },
    });

    fireEvent.click(screen.getByRole("button", { name: "Create" }));

    expect(onSubmit).toHaveBeenCalledWith({
      title: "Buy milk",
      completed: false,
      teamId: 1,
      categoryId: 10,
      projectId: null,
      dueDate: null,
      urgency: null,
      recurrenceDays: null,
    });
  });

  it("submits selected projectId", () => {
    const onSubmit = vi.fn();

    render(
      <TaskForm
        mode="create"
        teamId={1}
        categories={categories}
        projects={projects}
        onSubmit={onSubmit}
      />,
    );

    fireEvent.change(screen.getByLabelText("Title"), {
      target: { value: "Task" },
    });

    fireEvent.change(screen.getByLabelText("Project"), {
      target: { value: "20" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Create" }));

    expect(onSubmit).toHaveBeenCalledWith({
      title: "Task",
      completed: false,
      teamId: 1,
      categoryId: 10,
      projectId: 20,
      dueDate: null,
      urgency: null,
      recurrenceDays: null,
    });
  });

  it("submits completed=true when checkbox is checked", () => {
    const onSubmit = vi.fn();

    render(
      <TaskForm
        mode="create"
        teamId={1}
        categories={categories}
        projects={projects}
        onSubmit={onSubmit}
      />,
    );

    fireEvent.change(screen.getByLabelText("Title"), {
      target: { value: "Task" },
    });

    fireEvent.click(screen.getByText("Completed"));

    fireEvent.click(screen.getByRole("button", { name: "Create" }));

    expect(onSubmit).toHaveBeenCalledWith({
      title: "Task",
      completed: true,
      teamId: 1,
      categoryId: 10,
      projectId: null,
      dueDate: null,
      urgency: null,
      recurrenceDays: null,
    });
  });
});
