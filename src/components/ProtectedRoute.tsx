import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useStore } from "../context/StoreContext";

export default function ProtectedRoute() {
  const { data } = useStore();
  const location = useLocation();
  if (!data.adminSession) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}
