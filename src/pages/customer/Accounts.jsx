import { useMemo, useState } from "react";
import { toast } from "sonner";
import AppShell from "@/components/layout/AppShell";
import AccountCard from "@/components/banking/AccountCard";
import { ActionDialog } from "./Dashboard";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, ArrowDownCircle, ArrowUpCircle } from "lucide-react";
import { useUserAccounts, useOpenAccount } from "@/hooks/useBank";
import { useAuth } from "@/context/AuthContext";

export default function CustomerAccounts() {
  const { user } = useAuth();
  const { data: accounts = [], isLoading } = useUserAccounts(user?.id);
  const openAccountMutation = useOpenAccount();

  const [newType, setNewType] = useState("savings");

  const create = async () => {
    try {
      await openAccountMutation.mutateAsync({ userId: user.id, accountType: newType });
      toast.success(`Opened a new ${newType} account.`);
    } catch (e) {
      toast.error(e.message);
    }
  };

  if (isLoading) {
    return (
      <AppShell role="customer">
        <div className="flex items-center justify-center min-h-[50vh]">
          <p className="text-muted-foreground">Loading accounts...</p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell role="customer">
      <header className="mb-6">
        <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
          Accounts
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Manage your accounts and open new ones.
        </p>
      </header>

      <div className="grid md:grid-cols-2 gap-4 mb-8">
        {accounts.map((a) => (
          <div key={a.id} className="space-y-3">
            <AccountCard account={a} />
            <div className="flex gap-2">
              <ActionDialog
                account={a}
                mode="deposit"
                trigger={
                  <Button variant="secondary" size="sm">
                    <ArrowDownCircle className="size-4 mr-2" /> Deposit
                  </Button>
                }
              />
              <ActionDialog
                account={a}
                mode="withdraw"
                trigger={
                  <Button size="sm">
                    <ArrowUpCircle className="size-4 mr-2" /> Withdraw
                  </Button>
                }
              />
            </div>
          </div>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Open another account</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row gap-3 sm:items-center">
          <Select value={newType} onValueChange={setNewType}>
            <SelectTrigger className="sm:w-56">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="savings">Savings</SelectItem>
              <SelectItem value="current">Current</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={create}>
            <Plus className="size-4 mr-2" /> Open account
          </Button>
        </CardContent>
      </Card>
    </AppShell>
  );
}
