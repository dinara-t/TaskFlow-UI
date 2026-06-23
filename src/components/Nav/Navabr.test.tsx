import { render, screen } from "@testing-library/react";
import Navbar from "./Navbar";
import { MemoryRouter } from "react-router-dom";

describe("Navbar", () => {
  it("renders app title and navigation links", () => {
    render(
      <MemoryRouter initialEntries={["/tasks"]}>
        <Navbar />
      </MemoryRouter>,
    );

    expect(screen.getByText("TaskFlow")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Teams" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Tasks" })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Categories" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Projects" })).toBeInTheDocument();
  });

  it("marks teams link as active when on /teams", () => {
    render(
      <MemoryRouter initialEntries={["/teams"]}>
        <Navbar />
      </MemoryRouter>,
    );

    const teamsLink = screen.getByRole("link", { name: "Teams" });
    expect(teamsLink.getAttribute("class") || "").toContain("bg-gray-input");
  });

  it("marks tasks link as active when on /tasks", () => {
    render(
      <MemoryRouter initialEntries={["/tasks"]}>
        <Navbar />
      </MemoryRouter>,
    );

    const tasksLink = screen.getByRole("link", { name: "Tasks" });
    expect(tasksLink.getAttribute("class") || "").toContain("bg-gray-input");
  });

  it("marks categories link as active when on /categories", () => {
    render(
      <MemoryRouter initialEntries={["/categories"]}>
        <Navbar />
      </MemoryRouter>,
    );

    const categoriesLink = screen.getByRole("link", { name: "Categories" });
    expect(categoriesLink.getAttribute("class") || "").toContain(
      "bg-gray-input",
    );
  });

  it("marks projects link as active when on /projects", () => {
    render(
      <MemoryRouter initialEntries={["/projects"]}>
        <Navbar />
      </MemoryRouter>,
    );

    const projectsLink = screen.getByRole("link", { name: "Projects" });
    expect(projectsLink.getAttribute("class") || "").toContain(
      "bg-gray-input",
    );
  });
});