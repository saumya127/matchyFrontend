import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

export function ProtectedRoute() {
  const user = useSelector((state) => state.auth.user);
  const location = useLocation();

  return user ? <Outlet /> : <Navigate to="/" replace state={{ from: location }} />;
}
