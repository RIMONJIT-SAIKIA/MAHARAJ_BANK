import { Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useUserAccounts } from "@/hooks/useBank";

export default function Index() {
  const { user, ready: authReady } = useAuth();
  const { data: accounts, isLoading } = useUserAccounts(user?.id, {
    enabled: !!user,
  });

  if (!authReady || (user && isLoading)) return null;
  if (!user) return <Navigate to="/auth" replace />;
  if (user.role === "admin") return <Navigate to="/admin" replace />;
  if (!accounts || accounts.length === 0) return <Navigate to="/onboarding" replace />;
  return <Navigate to="/dashboard" replace />;
}
