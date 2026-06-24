import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import {
  ShieldCheck,
  Wallet,
  ArrowLeftRight,
  BarChart3,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { useAuth } from "@/context/AuthContext";
import { loginSchema, registerSchema } from "@/lib/validators";
import { getUserAccounts } from "@/services/accountsService";

// --------------------------------------------------
// AUTH PAGE
// --------------------------------------------------

export default function Auth() {
  const { user, ready, login, register } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("login");

  // -----------------------------
  // LOGIN FORM
  // -----------------------------
  const loginForm = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  // -----------------------------
  // REGISTER FORM
  // -----------------------------
  const regForm = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  // -----------------------------
  // LOADING
  // -----------------------------
  if (!ready) return null;

  // -----------------------------
  // REDIRECT IF LOGGED IN
  // -----------------------------
  if (user) {
    if (user.role === "admin") {
      return <Navigate to="/admin" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }

  // -----------------------------
  // LOGIN HANDLER
  // -----------------------------
  const handleLogin = async (data) => {
    try {
      const u = await login(data);
      toast.success(`Welcome back, ${u.name.split(" ")[0]}!`);

      if (u.role === "admin") {
        navigate("/admin");
      } else {
        const accs = await getUserAccounts(u.id);
        navigate(accs.length ? "/dashboard" : "/onboarding");
      }
    } catch (e) {
      toast.error(e.message);
    }
  };

  // -----------------------------
  // REGISTER HANDLER
  // -----------------------------
  const handleRegister = async (data) => {
    try {
      await register(data);
      toast.success("Account created successfully.");
      navigate("/onboarding");
    } catch (e) {
      toast.error(e.message);
    }
  };

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <main className="relative min-h-screen flex flex-col lg:grid lg:grid-cols-2 bg-background overflow-hidden">
      
      {/* LEFT SIDE: Hero Section */}
      <section
        className="
          flex flex-col justify-center lg:justify-between
          bg-gradient-to-tr from-black via-zinc-900 to-zinc-950
          text-white
          p-6 md:p-12
          relative
          overflow-hidden
          min-h-[40vh] lg:min-h-screen
        "
      >
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none" />

        {/* Golden glow - top left */}
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-yellow-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* Golden glow - bottom right */}
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-yellow-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex items-center gap-3 z-10 mb-8 lg:mb-0">
          <div className="size-10 lg:size-12 rounded-xl bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center shadow-lg">
            <ShieldCheck className="size-6 lg:size-7 text-black" />
          </div>
          <span className="text-lg md:text-xl lg:text-2xl font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 to-yellow-500 uppercase">
            MahaRaaj Bank
          </span>
        </div>

        <div className="relative space-y-4 lg:space-y-6 max-w-md z-10 mt-auto lg:mt-0">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight text-white drop-shadow-md">
            Experience <span className="text-yellow-500 block sm:inline">True Wealth.</span>
          </h1>
          <p className="opacity-90 text-base lg:text-lg font-light leading-relaxed">
            Exclusive banking, seamless transfers, and absolute control. Redefining your financial legacy.
          </p>

          <div className="grid grid-cols-3 gap-3 pt-4">
            <Feature icon={Wallet} label="Multi-account" />
            <Feature icon={ArrowLeftRight} label="Instant transfers" />
            <Feature icon={BarChart3} label="Live insights" />
          </div>
        </div>

        <div className="text-xs opacity-70 hidden lg:block pb-2">
          © {new Date().getFullYear()} MahaRaaj Bank. All rights reserved.
        </div>
      </section>

      {/* RIGHT SIDE: Auth Form */}
      <section className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 md:p-10 relative bg-muted/10 lg:bg-transparent -mt-6 lg:mt-0 z-20">
        <Card className="w-full max-w-md shadow-2xl border border-border/30 bg-background/95 backdrop-blur-3xl transition-all duration-300 hover:shadow-[0_20px_50px_rgba(0,0,0,0.1)] rounded-2xl lg:rounded-xl">
          <CardContent className="p-6 md:p-8">

            <div className="mb-6 space-y-1">
              <h2 className="text-xl md:text-2xl font-semibold tracking-tight">
                Welcome
              </h2>
              <p className="text-sm text-muted-foreground">
                Log in or create your customer account.
              </p>
            </div>

            {/* TABS */}
            <Tabs value={tab} onValueChange={setTab} className="w-full">
              <TabsList className="grid grid-cols-2 w-full mb-6 rounded-lg p-1">
                <TabsTrigger value="login" className="rounded-md">Log in</TabsTrigger>
                <TabsTrigger value="register" className="rounded-md">Sign up</TabsTrigger>
              </TabsList>

              {/* LOGIN */}
              <TabsContent value="login" className="mt-0">
                <form className="space-y-4" onSubmit={loginForm.handleSubmit(handleLogin)}>
                  <Field
                    label="Email"
                    type="email"
                    autoComplete="email"
                    placeholder="newuser@gmail.com"
                    register={loginForm.register("email")}
                    error={loginForm.formState.errors.email?.message}
                  />
                  <Field
                    label="Password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="••••••••"
                    register={loginForm.register("password")}
                    error={loginForm.formState.errors.password?.message}
                  />
                  <Button type="submit" className="w-full mt-2" size="lg">
                    Log in
                  </Button>
                </form>
              </TabsContent>

              {/* REGISTER */}
              <TabsContent value="register" className="mt-0">
                <form className="space-y-4" onSubmit={regForm.handleSubmit(handleRegister)}>
                  <Field
                    label="Full name"
                    placeholder="Maharaj Daa"
                    register={regForm.register("name")}
                    error={regForm.formState.errors.name?.message}
                  />
                  <Field
                    label="Email"
                    type="email"
                    autoComplete="email"
                    placeholder="mharaaj@king.com"
                    register={regForm.register("email")}
                    error={regForm.formState.errors.email?.message}
                  />
                  <Field
                    label="Password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="••••••••"
                    register={regForm.register("password")}
                    error={regForm.formState.errors.password?.message}
                  />
                  <Button type="submit" className="w-full mt-2" size="lg">
                    Create account
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
        
        <div className="text-xs opacity-50 mt-8 lg:hidden text-center">
          © {new Date().getFullYear()} MahaRaaj Bank. All rights reserved.
        </div>
      </section>
    </main>
  );
}

// --------------------------------------------------
// FIELD COMPONENT
// --------------------------------------------------

function Field({ label, error, register, ...rest }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-medium">
        {label}
      </Label>
      <Input
        className="transition-all focus-visible:ring-2 focus-visible:ring-yellow-500/30"
        {...register}
        {...rest}
      />
      {error && (
        <p className="text-xs text-destructive mt-1 font-medium">
          {error}
        </p>
      )}
    </div>
  );
}

// --------------------------------------------------
// FEATURE CARD
// --------------------------------------------------

function Feature({ icon: Icon, label }) {
  return (
    <div className="flex flex-col items-center sm:items-start text-center sm:text-left gap-2 group">
      <div className="size-10 sm:size-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center transition-all duration-300 group-hover:bg-yellow-500/20 group-hover:border-yellow-500/30 group-hover:scale-105">
        <Icon className="size-5 sm:size-6 text-yellow-400" />
      </div>
      <span className="text-xs sm:text-sm font-medium opacity-90 transition-opacity group-hover:opacity-100">
        {label}
      </span>
    </div>
  );
}