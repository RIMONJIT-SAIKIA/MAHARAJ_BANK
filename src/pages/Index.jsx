import { Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { getUserAccounts } from "@/services/accountsService";

export default function Index() {
  const { user, ready } = useAuth();
  if (!ready) return null;
  if (!user) return <Navigate to="/auth" replace />;
  if (user.role === "admin") return <Navigate to="/admin" replace />;
  const accs = getUserAccounts(user.id);
  if (accs.length === 0) return <Navigate to="/onboarding" replace />;
  return <Navigate to="/dashboard" replace />;
}
