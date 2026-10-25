import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, Route, Routes } from "react-router-dom";
import HomePage from "./pages/home-page.jsx";
import DashboardPage from "./pages/dashboard-page.jsx";
import ConfigureKeysPage from "./pages/configure-keys-page.jsx";
import ResumeCatalogPage from "./pages/resume-catalog-page.jsx";
import ResumeEditorPage from "./pages/resume-editor-page.jsx";
import InDevelopmentPage from "./pages/in-development-page.jsx";
import AdminSyncPage from "./pages/admin-sync-page.jsx";
import BuyMeACoffeePage from "./pages/buy-me-a-coffee-page.jsx";
import ReportIssuePage from "./pages/report-issue-page.jsx";
import AboutPage from "./pages/about-page.jsx";
import TermsOfServicePage from "./pages/terms-of-service-page.jsx";
import { ProtectedRoute } from "./components/protected-route.jsx";
import { SiteFooter } from "./components/site-footer.jsx";
import { DeveloperNote } from "./components/developer-note.jsx";
import { resumeToolsInDevelopment } from "./lib/features.js";
import { saveAccessToken } from "./services/auth.js";
import { initializeAuth } from "./store/auth-slice.js";

const NOTE_SEEN_KEY = "developerNoteSeen";

export default function App() {
  const dispatch = useDispatch();
  const authStatus = useSelector((state) => state.auth.status);
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "light");
  const [noteOpen, setNoteOpen] = useState(() => localStorage.getItem(NOTE_SEEN_KEY) !== "true");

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

  function closeNote() {
    localStorage.setItem(NOTE_SEEN_KEY, "true");
    setNoteOpen(false);
  }

  if (authStatus === "idle" || authStatus === "loading") {
    return <main className="grid min-h-screen place-items-center">
      <p className="flex items-baseline gap-3"><span className="font-serif text-3xl font-semibold tracking-[-0.02em]">Matchy</span><span className="animate-pulse font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Loading</span></p>
    </main>;
  }

  const themeProps = { theme, onToggleTheme: () => setTheme(theme === "dark" ? "light" : "dark") };
  const resumeTool = (page, section) => resumeToolsInDevelopment ? <InDevelopmentPage {...themeProps} section={section} /> : page;
  const isAdminSyncPath = window.location.pathname.startsWith("/admin/user/");

  return <div className="flex min-h-screen flex-col">
    <div className="flex-1">
      <Routes>
        <Route path="/" element={<HomePage {...themeProps} />} />
        <Route path="/buy-me-a-coffee" element={<BuyMeACoffeePage {...themeProps} />} />
        <Route path="/report-issue" element={<ReportIssuePage {...themeProps} />} />
        <Route path="/about" element={<AboutPage {...themeProps} />} />
        <Route path="/terms-of-service" element={<TermsOfServicePage {...themeProps} />} />
        <Route path="/admin/user/:adminSecret" element={<AdminSyncPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage {...themeProps} />} />
          <Route path="/configure-keys" element={resumeTool(<ConfigureKeysPage {...themeProps} />, "API keys")} />
          <Route path="/resume-catalog" element={resumeTool(<ResumeCatalogPage {...themeProps} />, "Resumes")} />
          <Route path="/resume-catalog/:resumeId" element={resumeTool(<ResumeEditorPage {...themeProps} />, "Resumes")} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
    {!isAdminSyncPath && <SiteFooter onOpenNote={() => setNoteOpen(true)} />}
    {!isAdminSyncPath && <DeveloperNote open={noteOpen} onClose={closeNote} />}
  </div>;
}
