import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { signOut } from "../store/auth-slice.js";

export default function DashboardPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  async function handleSignOut() {
    await dispatch(signOut()).unwrap();
    navigate("/");
  }

  return <main className="min-h-screen bg-background p-6 text-foreground"><div className="mx-auto max-w-4xl"><div className="flex items-center justify-between"><Link to="/" className="font-semibold text-accent">Matchy</Link><button onClick={handleSignOut} className="text-sm font-semibold text-accent hover:underline">Sign out</button></div><section className="mt-12 rounded-[2rem] border border-border bg-card p-8 shadow-xl shadow-primary/10"><h1 className="text-3xl font-semibold">Welcome, {user.name}.</h1><p className="mt-2 text-muted-foreground">Your companion workspace is ready.</p></section></div></main>;
}
