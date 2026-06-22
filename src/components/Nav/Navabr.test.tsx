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
    expect(screen.getByRole("link", { name: "Tasks" })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Categories" }),
    ).toBeInTheDocument();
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

  it("marks Categories link as active when on /categories", () => {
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
});
