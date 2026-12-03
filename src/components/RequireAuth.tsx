import { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Loading, NotConfigured } from "./ui";

export function RequireAuth({ children, admin }: { children: ReactNode; admin?: boolean }) {
  const a = useAuth(); const loc = useLocation();
  if (!a.configured) return <NotConfigured />;
  if (!a.ready) return <div className="container-dga py-10"><Loading /></div>;
  if (!a.session) return <Navigate to="/login" state={{ from: loc.pathname + loc.search }} replace />;
  if (admin && !a.isAdmin) return <div className="container-dga py-16"><h1 className="text-4xl">Admins only</h1><p className="mt-3 text-charcoal/70">You don't have access to this area.</p></div>;
  return <>{children}</>;
}
