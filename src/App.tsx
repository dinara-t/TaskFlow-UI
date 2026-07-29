import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./Layout";
import TasksPage from "./pages/TasksPage";
import CategoriesPage from "./pages/CategoriesPage";
import ProjectsPage from "./pages/ProjectsPage";
import TeamsPage from "./pages/TeamsPage";
import NotFoundPage from "./pages/NotFoundPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ProtectedRoute from "./components/ProtectedRoute/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import { ActiveTeamProvider } from "./context/ActiveTeamContext";

export default function App() {
  return (
    <AuthProvider>
      <ActiveTeamProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route element={<ProtectedRoute />}>
              <Route index element={<Navigate to="/teams" replace />} />
              <Route path="/teams" element={<TeamsPage />} />
              <Route path="/tasks" element={<TasksPage />} />
              <Route path="/categories" element={<CategoriesPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </ActiveTeamProvider>
    </AuthProvider>
  );
}
