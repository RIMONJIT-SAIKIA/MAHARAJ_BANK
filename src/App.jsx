import { useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/context/AuthContext";
import ProtectedRoute from "@/components/layout/ProtectedRoute";
import { ThemeProvider } from "@/components/ThemeProvider";
import { supabase } from "./supabaseClient.js";

import Index from "./pages/Index.jsx";
import Auth from "./pages/Auth.jsx";
import Onboarding from "./pages/Onboarding.jsx";
import NotFound from "./pages/NotFound.jsx";

import CustomerDashboard from "./pages/customer/Dashboard.jsx";
import CustomerAccounts from "./pages/customer/Accounts.jsx";
import CustomerTransactions from "./pages/customer/Transactions.jsx";
import CustomerTransfer from "./pages/customer/Transfer.jsx";
import CustomerStatement from "./pages/customer/Statement.jsx";

import AdminOverview from "./pages/admin/Overview.jsx";
import AdminUsers from "./pages/admin/Users.jsx";
import AdminAccounts from "./pages/admin/Accounts.jsx";
import AdminTransactions from "./pages/admin/Transactions.jsx";

const queryClient = new QueryClient();

const App = () => {
  useEffect(() => {
    async function testConnection() {
      const { data, error } = await supabase
        .from("users")
        .select("*");

      console.log("Supabase Data:", data);
      console.log("Supabase Error:", error);
    }

    testConnection();
  }, []);

  return (
    <ThemeProvider attribute="class" defaultTheme="light" themes={['light', 'dark', 'aqua']} enableSystem disableTransitionOnChange>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
        <Toaster />
        <Sonner />
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<Auth />} />

              <Route
                path="/onboarding"
                element={
                  <ProtectedRoute role="customer">
                    <Onboarding />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute role="customer">
                    <CustomerDashboard />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/dashboard/accounts"
                element={
                  <ProtectedRoute role="customer">
                    <CustomerAccounts />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/dashboard/transactions"
                element={
                  <ProtectedRoute role="customer">
                    <CustomerTransactions />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/dashboard/transfer"
                element={
                  <ProtectedRoute role="customer">
                    <CustomerTransfer />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/dashboard/statement"
                element={
                  <ProtectedRoute role="customer">
                    <CustomerStatement />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin"
                element={
                  <ProtectedRoute role="admin">
                    <AdminOverview />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute role="admin">
                    <AdminUsers />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin/accounts"
                element={
                  <ProtectedRoute role="admin">
                    <AdminAccounts />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin/transactions"
                element={
                  <ProtectedRoute role="admin">
                    <AdminTransactions />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
    </ThemeProvider>
  );
};

export default App;