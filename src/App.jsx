import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, Route, Routes } from "react-router-dom";
import HomePage from "./pages/home-page.jsx";
import DashboardPage from "./pages/dashboard-page.jsx";
import ConfigureKeysPage from "./pages/configure-keys-page.jsx";
import ResumeCatalogPage from "./pages/resume-catalog-page.jsx";
import ResumeEditorPage from "./pages/resume-editor-page.jsx";
import { ProtectedRoute } from "./components/protected-route.jsx";
import { saveAccessToken } from "./services/auth.js";
import { initializeAuth } from "./store/auth-slice.js";

export default function App() {
  const dispatch = useDispatch();
  const authStatus = useSelector((state) => state.auth.status);
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "light");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    const token = new URLSearchParams(window.location.hash.slice(1)).get("accessToken")
      || new URLSearchParams(window.location.search).get("accessToken");
    if (token) {
      saveAccessToken(token);
      window.history.replaceState({}, "", "/");
    }
    dispatch(initializeAuth());
  }, [dispatch]);

  if (authStatus === "idle" || authStatus === "loading") {
    return <main className="grid min-h-screen place-items-center bg-background text-foreground">Waking your companion...</main>;
  }

  return <Routes>
    <Route path="/" element={<HomePage theme={theme} onToggleTheme={() => setTheme(theme === "dark" ? "light" : "dark")} />} />
    <Route element={<ProtectedRoute />}>
      <Route path="/dashboard" element={<DashboardPage theme={theme} onToggleTheme={() => setTheme(theme === "dark" ? "light" : "dark")} />} />
      <Route path="/configure-keys" element={<ConfigureKeysPage theme={theme} onToggleTheme={() => setTheme(theme === "dark" ? "light" : "dark")} />} />
      <Route path="/resume-catalog" element={<ResumeCatalogPage theme={theme} onToggleTheme={() => setTheme(theme === "dark" ? "light" : "dark")} />} />
      <Route path="/resume-catalog/:resumeId" element={<ResumeEditorPage theme={theme} onToggleTheme={() => setTheme(theme === "dark" ? "light" : "dark")} />} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}
