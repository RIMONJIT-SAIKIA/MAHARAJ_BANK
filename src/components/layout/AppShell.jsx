import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Wallet,
  ArrowLeftRight,
  Receipt,
  FileDown,
  LogOut,
  Users,
  ShieldCheck,
  Menu,
  User,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ThemeToggle";

const customerLinks = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/dashboard/accounts", label: "Accounts", icon: Wallet },
  { to: "/dashboard/transactions", label: "Transactions", icon: Receipt },
  { to: "/dashboard/transfer", label: "Transfer", icon: ArrowLeftRight },
  { to: "/dashboard/statement", label: "Statement", icon: FileDown },
];

const adminLinks = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/accounts", label: "Accounts", icon: Wallet },
  { to: "/admin/transactions", label: "Transactions", icon: Receipt },
];

function SidebarBody({ links, onNavigate }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="flex h-full flex-col bg-sidebar/80 backdrop-blur-xl border-r border-sidebar-border/50 text-sidebar-foreground shadow-2xl">
      <div className="flex items-center gap-2 px-5 py-5 border-b border-sidebar-border/50">
        <div className="size-8 rounded-md bg-gradient-accent flex items-center justify-center">
          <ShieldCheck className="size-5 text-accent-foreground" />
        </div>
        <div>
          <div className="font-semibold tracking-tight">
             Bank</div>
          <div className="text-xs text-sidebar-foreground/70 capitalize">
            {user?.role} portal
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "hover:bg-sidebar-accent/60"
              )
            }
          >
            <Icon className="size-4" />
            <span>{label}</span>
          </NavLink>
        ))}

        <div className="pt-6 pb-2">
          <div className="px-3 text-xs font-semibold text-sidebar-foreground/50 uppercase tracking-wider mb-3">
            Theme
          </div>
          <div className="px-3 space-y-1">
            <ThemeToggle />
          </div>
        </div>
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <div className="px-2 py-2 text-xs text-sidebar-foreground/70">
          Signed in as
          <div className="text-sm text-sidebar-foreground font-medium truncate">
            {user?.name}
          </div>
        </div>
        <Button
          variant="ghost"
          className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          onClick={() => {
            logout();
            navigate("/auth", { replace: true });
          }}
        >
          <LogOut className="size-4 mr-2" /> Log out
        </Button>
      </div>
    </div>
  );
}

export default function AppShell({ children, role }) {
  const [open, setOpen] = useState(false);
  const links = role === "admin" ? adminLinks : customerLinks;

  return (
    <div className="min-h-screen flex bg-muted/30">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:w-64 shrink-0">
        <SidebarBody links={links} />
      </aside>

      {/* Mobile sidebar and top actions */}
      <div className="md:hidden fixed top-3 left-3 right-3 z-40 flex justify-between items-center pointer-events-none">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button size="icon" variant="secondary" className="shadow-card-soft pointer-events-auto">
              <Menu className="size-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-64 pointer-events-auto">
            <SidebarBody links={links} onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
      </div>

      <main className="flex-1 min-w-0">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-10 pt-16 md:pt-10">
          {children}
        </div>
      </main>
    </div>
  );
}
