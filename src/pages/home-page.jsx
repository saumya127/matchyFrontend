import { useDispatch, useSelector } from "react-redux";
import { Navigate, useNavigate } from "react-router-dom";
import { AuthCard } from "../components/auth-card.jsx";
import { Navbar } from "../components/navbar.jsx";
import { setUser } from "../store/auth-slice.js";

export default function HomePage({ theme, onToggleTheme }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  function handleAuthenticated(authenticatedUser) {
    dispatch(setUser(authenticatedUser));
    navigate("/dashboard");
  }

  return (
    <main className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <Navbar theme={theme} onToggleTheme={onToggleTheme} />
      <section className="mx-auto grid max-w-6xl gap-8 px-4 pb-10 pt-10 sm:px-6 md:grid-cols-[1.1fr_0.9fr] md:items-center md:pb-14 md:pt-16">
        <div>
          <h1 className="max-w-2xl text-4xl font-semibold tracking-tight md:text-7xl">
            Software with a little more soul.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-muted-foreground">
            Find your next opportunity and prepare a resume that feels like you.
          </p>
        </div>
        <AuthCard onAuthenticated={handleAuthenticated} />
      </section>
    </main>
  );
}
