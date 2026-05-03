import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ArrowDownCircle, ArrowUpCircle, Plus } from "lucide-react";

import AppShell from "@/components/layout/AppShell";
import AccountCard from "@/components/banking/AccountCard";
import TransactionTable from "@/components/banking/TransactionTable";
import {
  BalanceTrendChart,
  DepositsVsWithdrawalsChart,
} from "@/components/banking/Charts";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { useAuth } from "@/context/AuthContext";
import { getUserAccounts } from "@/services/accountsService";
import {
  deposit,
  withdraw,
  getAccountTransactions,
  listTransactions,
} from "@/services/transactionsService";
import { amountSchema } from "@/lib/validators";
import { money } from "@/lib/format";

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [tick, setTick] = useState(0);
  const refresh = () => setTick((t) => t + 1);

  const accounts = useMemo(() => getUserAccounts(user.id), [user.id, tick]);
  const allTxs = useMemo(() => {
    const ids = new Set(accounts.map((a) => a.id));
    return listTransactions()
      .filter((t) => ids.has(t.accountId))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [accounts, tick]);

  const totalBalance = accounts.reduce((s, a) => s + a.balance, 0);
  const primary = accounts[0];
  const primaryTxs = primary ? getAccountTransactions(primary.id) : [];

  return (
    <AppShell role="customer">
      <header className="mb-6 flex flex-col md:flex-row md:items-end md:justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
            Hello, {user.name.split(" ")[0]}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Here's a snapshot of your money today.
          </p>
        </div>
        <div className="flex gap-2">
          <ActionDialog
            account={primary}
            mode="deposit"
            onDone={refresh}
            trigger={
              <Button variant="secondary">
                <ArrowDownCircle className="size-4 mr-2" /> Deposit
              </Button>
            }
          />
          <ActionDialog
            account={primary}
            mode="withdraw"
            onDone={refresh}
            trigger={
              <Button>
                <ArrowUpCircle className="size-4 mr-2" /> Withdraw
              </Button>
            }
          />
        </div>
      </header>

      {/* Summary */}
      <div className="grid md:grid-cols-3 gap-4 mb-6">
        <Stat label="Total balance" value={money(totalBalance)} accent />
        <Stat label="Accounts" value={String(accounts.length)} />
        <Stat label="Transactions" value={String(allTxs.length)} />
      </div>

      {/* Accounts */}
      <h2 className="text-lg font-semibold mb-3">Your accounts</h2>
      <div className="grid md:grid-cols-2 gap-4 mb-8">
        {accounts.map((a) => (
          <AccountCard key={a.id} account={a} />
        ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-4 mb-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Balance trend (30 days)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              {primary ? (
                <BalanceTrendChart
                  transactions={primaryTxs}
                  currentBalance={primary.balance}
                />
              ) : null}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Deposits vs withdrawals (6 months)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <DepositsVsWithdrawalsChart transactions={allTxs} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent transactions */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold">Recent activity</h2>
      </div>
      <TransactionTable transactions={allTxs.slice(0, 6)} />
    </AppShell>
  );
}

function Stat({ label, value, accent }) {
  return (
    <Card
      className={
        accent
          ? "bg-gradient-primary text-primary-foreground border-0 shadow-elegant"
          : ""
      }
    >
      <CardContent className="p-5">
        <div
          className={
            "text-xs uppercase tracking-wide " +
            (accent ? "opacity-80" : "text-muted-foreground")
          }
        >
          {label}
        </div>
        <div className="text-2xl font-semibold mt-1">{value}</div>
      </CardContent>
    </Card>
  );
}

export function ActionDialog({ account, mode, onDone, trigger }) {
  const [open, setOpen] = useState(false);
  const [accountId, setAccountId] = useState(account?.id || "");
  const { user } = useAuth();
  const accounts = getUserAccounts(user.id);
  const form = useForm({
    resolver: zodResolver(amountSchema),
    defaultValues: { amount: "" },
  });

  const submit = (data) => {
    const id = accountId || account?.id;
    if (!id) return toast.error("Choose an account.");
    try {
      if (mode === "deposit")
        deposit({ accountId: id, amount: data.amount });
      else withdraw({ accountId: id, amount: data.amount });
      toast.success(
        `${mode === "deposit" ? "Deposited" : "Withdrew"} ${money(data.amount)}.`
      );
      form.reset();
      setOpen(false);
      onDone?.();
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="capitalize">{mode} funds</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(submit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Account</Label>
            <Select
              value={accountId || account?.id}
              onValueChange={setAccountId}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select account" />
              </SelectTrigger>
              <SelectContent>
                {accounts.map((a) => (
                  <SelectItem key={a.id} value={a.id}>
                    {a.accountNumber} · {a.accountType} · {money(a.balance)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Amount</Label>
            <Input
              type="number"
              step="0.01"
              placeholder="0.00"
              {...form.register("amount")}
            />
            {form.formState.errors.amount && (
              <p className="text-xs text-destructive">
                {form.formState.errors.amount.message}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button type="submit" className="w-full">
              <Plus className="size-4 mr-2" />
              Confirm {mode}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
