import { useMemo, useState } from "react";
import AppShell from "@/components/layout/AppShell";
import TransactionTable from "@/components/banking/TransactionTable";
import PagerControls from "@/components/banking/PagerControls";
import { Card, CardContent } from "@/components/ui/card";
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
import { useUserAccounts, useAllTransactions } from "@/hooks/useBank";

const PAGE_SIZE = 8;

export default function CustomerTransactions() {
  const { user } = useAuth();
  const { data: accounts = [], isLoading: loadingAccs } = useUserAccounts(user?.id);
  const { data: transactions = [], isLoading: loadingTxs } = useAllTransactions();
  const accountsById = useMemo(() => Object.fromEntries(accounts.map((a) => [a.id, a])), [accounts]);

  const [accountId, setAccountId] = useState("all");
  const [type, setType] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const ids = new Set(accounts.map((a) => a.id));
    return transactions
      .filter((t) => ids.has(t.accountId))
      .filter((t) => (accountId === "all" ? true : t.accountId === accountId))
      .filter((t) => {
        if (type === "all") return true;
        if (type === "deposit") return t.type === "deposit" && !t.transferId;
        if (type === "withdraw") return t.type === "withdraw" && !t.transferId;
        if (type === "transfer-in")
          return t.type === "deposit" && t.transferId;
        if (type === "transfer-out")
          return t.type === "withdraw" && t.transferId;
        return true;
      })
      .filter((t) => {
        const d = new Date(t.createdAt);
        if (from && d < new Date(from)) return false;
        if (to) {
          const end = new Date(to);
          end.setHours(23, 59, 59, 999);
          if (d > end) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [accounts, transactions, accountId, type, from, to]);

  if (loadingAccs || loadingTxs) {
    return (
      <AppShell role="customer">
        <div className="flex items-center justify-center min-h-[50vh]">
          <p className="text-muted-foreground">Loading transactions...</p>
        </div>
      </AppShell>
    );
  }

  const start = (page - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(start, start + PAGE_SIZE);

  return (
    <AppShell role="customer">
      <header className="mb-6">
        <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
          Transactions
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Filter by account, type, or date range.
        </p>
      </header>

      <Card className="mb-4">
        <CardContent className="p-4 grid md:grid-cols-4 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Account</Label>
            <Select
              value={accountId}
              onValueChange={(v) => {
                setAccountId(v);
                setPage(1);
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All accounts</SelectItem>
                {accounts.map((a) => (
                  <SelectItem key={a.id} value={a.id}>
                    {a.accountNumber} · {a.accountType}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Type</Label>
            <Select
              value={type}
              onValueChange={(v) => {
                setType(v);
                setPage(1);
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                <SelectItem value="deposit">Deposit</SelectItem>
                <SelectItem value="withdraw">Withdraw</SelectItem>
                <SelectItem value="transfer-in">Transfer in</SelectItem>
                <SelectItem value="transfer-out">Transfer out</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">From</Label>
            <Input
              type="date"
              value={from}
              onChange={(e) => {
                setFrom(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">To</Label>
            <Input
              type="date"
              value={to}
              onChange={(e) => {
                setTo(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </CardContent>
      </Card>

      <TransactionTable
        transactions={pageItems}
        showAccount
        accountsById={accountsById}
      />
      <PagerControls
        page={page}
        pageSize={PAGE_SIZE}
        total={filtered.length}
        onPageChange={setPage}
      />
    </AppShell>
  );
}
