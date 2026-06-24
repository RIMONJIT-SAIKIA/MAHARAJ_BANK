import { useMemo } from "react";
import AppShell from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import TransactionTable from "@/components/banking/TransactionTable";
import { VolumeChart, DepositsVsWithdrawalsChart } from "@/components/banking/Charts";
import { useAllUsers, useAllAccounts, useAllTransactions } from "@/hooks/useBank";
import { money } from "@/lib/format";
import { Users, Wallet, Banknote, Receipt } from "lucide-react";

export default function AdminOverview() {
  const { data: users = [], isLoading: loadingUsers } = useAllUsers();
  const { data: accounts = [], isLoading: loadingAccounts } = useAllAccounts();
  const { data: txs = [], isLoading: loadingTxs } = useAllTransactions();

  const stats = useMemo(() => {
    const totals = txs.reduce(
      (s, t) => {
        if (t.type === "deposit") s.dep += t.amount;
        else s.wd += t.amount;
        return s;
      },
      { dep: 0, wd: 0 }
    );
    return {
      customers: users.filter((u) => u.role === "customer").length,
      accounts: accounts.length,
      held: accounts.reduce((s, a) => s + a.balance, 0),
      txs: txs.length,
      ...totals,
    };
  }, [users, accounts, txs]);

  const accountsById = useMemo(() => Object.fromEntries(accounts.map((a) => [a.id, a])), [accounts]);
  const recent = useMemo(() => [...txs]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 8), [txs]);

  if (loadingUsers || loadingAccounts || loadingTxs) {
    return (
      <AppShell role="admin">
        <div className="flex items-center justify-center min-h-[50vh]">
          <p className="text-muted-foreground">Loading bank metrics...</p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell role="admin">
      <header className="mb-6">
        <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
          Admin overview
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Bank-wide metrics and recent activity.
        </p>
      </header>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Stat label="Customers" value={stats.customers} icon={Users} />
        <Stat label="Accounts" value={stats.accounts} icon={Wallet} />
        <Stat label="Total balance held" value={money(stats.held)} icon={Banknote} accent />
        <Stat label="Transactions" value={stats.txs} icon={Receipt} />
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <Stat label="Total deposits" value={money(stats.dep)} />
        <Stat label="Total withdrawals" value={money(stats.wd)} />
      </div>

      <div className="grid lg:grid-cols-2 gap-4 mb-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Daily volume (14 days)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <VolumeChart transactions={txs} />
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
              <DepositsVsWithdrawalsChart transactions={txs} />
            </div>
          </CardContent>
        </Card>
      </div>

      <h2 className="text-lg font-semibold mb-3">Recent transactions</h2>
      <TransactionTable
        transactions={recent}
        showAccount
        accountsById={accountsById}
      />
    </AppShell>
  );
}

function Stat({ label, value, icon: Icon, accent }) {
  return (
    <Card
      className={
        accent
          ? "bg-gradient-primary text-primary-foreground border-0 shadow-elegant"
          : ""
      }
    >
      <CardContent className="p-5 flex items-center justify-between">
        <div>
          <div
            className={
              "text-xs uppercase tracking-wide " +
              (accent ? "opacity-80" : "text-muted-foreground")
            }
          >
            {label}
          </div>
          <div className="text-xl md:text-2xl font-semibold mt-1">{value}</div>
        </div>
        {Icon && (
          <div
            className={
              "size-10 rounded-md flex items-center justify-center " +
              (accent ? "bg-primary-foreground/10" : "bg-muted")
            }
          >
            <Icon className="size-5" />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
