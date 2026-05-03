import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ShieldCheck, Wallet, ArrowLeftRight, BarChart3 } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { loginSchema, registerSchema } from "@/lib/validators";
import { getUserAccounts } from "@/services/accountsService";

export default function Auth() {
  const { user, ready, login, register } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("login");

  const loginForm = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });
  const regForm = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  if (!ready) return null;
  if (user) {
    if (user.role === "admin") return <Navigate to="/admin" replace />;
    const accs = getUserAccounts(user.id);
    return <Navigate to={accs.length ? "/dashboard" : "/onboarding"} replace />;
  }

  const handleLogin = (data) => {
    try {
      const u = login(data);
      toast.success(`Welcome back, ${u.name.split(" ")[0]}!`);
      if (u.role === "admin") navigate("/admin");
      else {
        const accs = getUserAccounts(u.id);
        navigate(accs.length ? "/dashboard" : "/onboarding");
      }
    } catch (e) {
      toast.error(e.message);
    }
  };

  const handleRegister = (data) => {
    try {
      register(data);
      toast.success("Account created. Choose your first account type.");
      navigate("/onboarding");
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <main className="min-h-screen grid lg:grid-cols-2 bg-background">
      {/* Brand panel */}
      <section className="hidden lg:flex flex-col justify-between bg-gradient-primary text-primary-foreground p-12">
        <div className="flex items-center gap-2">
          <div className="size-9 rounded-md bg-gradient-accent flex items-center justify-center">
            <ShieldCheck className="size-5 text-accent-foreground" />
          </div>
          <span className="text-xl font-semibold tracking-tight">NovaBank</span>
        </div>
        <div className="space-y-6 max-w-md">
          <h1 className="text-4xl font-semibold leading-tight">
            Banking made simple, secure, and beautifully clear.
          </h1>
          <p className="opacity-80">
            Manage accounts, send transfers, and track every transaction from one
            elegant dashboard.
          </p>
          <div className="grid grid-cols-3 gap-4 pt-4">
            <Feature icon={Wallet} label="Multi-account" />
            <Feature icon={ArrowLeftRight} label="Instant transfers" />
            <Feature icon={BarChart3} label="Live insights" />
          </div>
        </div>
        <div className="text-xs opacity-70">
          Demo only — no real money is moved.
        </div>
      </section>

      {/* Form panel */}
      <section className="flex items-center justify-center p-6 md:p-10">
        <Card className="w-full max-w-md shadow-elegant border-border/60">
          <CardContent className="p-6 md:p-8">
            <div className="mb-6 lg:hidden flex items-center gap-2">
              <div className="size-8 rounded-md bg-gradient-primary flex items-center justify-center">
                <ShieldCheck className="size-5 text-primary-foreground" />
              </div>
              <span className="font-semibold">NovaBank</span>
            </div>
            <h2 className="text-2xl font-semibold tracking-tight">Welcome</h2>
            <p className="text-sm text-muted-foreground mb-6">
              Log in or create your customer account.
            </p>

            <Tabs value={tab} onValueChange={setTab} className="w-full">
              <TabsList className="grid grid-cols-2 w-full">
                <TabsTrigger value="login">Log in</TabsTrigger>
                <TabsTrigger value="register">Sign up</TabsTrigger>
              </TabsList>

              <TabsContent value="login" className="pt-4">
                <form
                  className="space-y-4"
                  onSubmit={loginForm.handleSubmit(handleLogin)}
                >
                  <Field
                    label="Email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    register={loginForm.register("email")}
                    error={loginForm.formState.errors.email?.message}
                  />
                  <Field
                    label="Password"
                    type="password"
                    autoComplete="current-password"
                    register={loginForm.register("password")}
                    error={loginForm.formState.errors.password?.message}
                  />
                  <Button type="submit" className="w-full">
                    Log in
                  </Button>
                </form>

                <div className="mt-5 rounded-md border bg-muted/40 p-3 text-xs text-muted-foreground">
                  <div className="font-medium text-foreground mb-1">
                    Demo accounts
                  </div>
                  <div>Admin · admin@bank.local / admin123</div>
                  <div>Customer · alice@demo.com / alice123</div>
                  <div>Customer · bob@demo.com / bob123</div>
                </div>
              </TabsContent>

              <TabsContent value="register" className="pt-4">
                <form
                  className="space-y-4"
                  onSubmit={regForm.handleSubmit(handleRegister)}
                >
                  <Field
                    label="Full name"
                    placeholder="Jane Doe"
                    register={regForm.register("name")}
                    error={regForm.formState.errors.name?.message}
                  />
                  <Field
                    label="Email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    register={regForm.register("email")}
                    error={regForm.formState.errors.email?.message}
                  />
                  <Field
                    label="Password"
                    type="password"
                    autoComplete="new-password"
                    register={regForm.register("password")}
                    error={regForm.formState.errors.password?.message}
                  />
                  <Button type="submit" className="w-full">
                    Create account
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}

function Field({ label, error, register, ...rest }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <Input {...register} {...rest} />
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

function Feature({ icon: Icon, label }) {
  return (
    <div className="flex flex-col items-start gap-1.5">
      <div className="size-9 rounded-md bg-primary-foreground/10 flex items-center justify-center">
        <Icon className="size-4" />
      </div>
      <span className="text-xs opacity-90">{label}</span>
    </div>
  );
}
