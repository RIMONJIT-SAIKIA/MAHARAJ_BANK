import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Wallet, PiggyBank } from "lucide-react";
import { useOpenAccount } from "@/hooks/useBank";
import { useAuth } from "@/context/AuthContext";

export default function Onboarding() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const openAccountMutation = useOpenAccount();

  const choose = async (type) => {
    try {
      await openAccountMutation.mutateAsync({ userId: user.id, accountType: type });
      toast.success(`Your ${type} account is ready.`);
      navigate("/dashboard");
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-muted/40">
      <div className="w-full max-w-3xl">
        <div className="text-center mb-8">
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
            Welcome, {user?.name?.split(" ")[0]}
          </h1>
          <p className="text-muted-foreground mt-2">
            Choose the type of account to open first. You can open another later.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          <Choice
            icon={PiggyBank}
            title="Savings account"
            blurb="Best for setting money aside. Earn on what you save."
            onClick={() => choose("savings")}
          />
          <Choice
            icon={Wallet}
            title="Current account"
            blurb="Best for everyday spending and transfers."
            onClick={() => choose("current")}
          />
        </div>
      </div>
    </main>
  );
}

function Choice({ icon: Icon, title, blurb, onClick }) {
  return (
    <Card className="border-border/60 hover:shadow-elegant transition-shadow">
      <CardContent className="p-6 flex flex-col items-start gap-4">
        <div className="size-12 rounded-lg bg-gradient-primary flex items-center justify-center text-primary-foreground">
          <Icon className="size-6" />
        </div>
        <div>
          <h3 className="font-semibold text-lg">{title}</h3>
          <p className="text-sm text-muted-foreground mt-1">{blurb}</p>
        </div>
        <Button onClick={onClick} className="mt-2">
          Open {title.split(" ")[0].toLowerCase()} account
        </Button>
      </CardContent>
    </Card>
  );
}
