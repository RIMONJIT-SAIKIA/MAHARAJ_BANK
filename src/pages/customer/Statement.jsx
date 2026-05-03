import { useMemo, useState } from "react";
import { toast } from "sonner";
import AppShell from "@/components/layout/AppShell";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import TransactionTable from "@/components/banking/TransactionTable";
import { FileDown } from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import { getUserAccounts } from "@/services/accountsService";
import { listTransactions } from "@/services/transactionsService";
import { downloadStatement } from "@/lib/pdf";

export default function CustomerStatement() {
  const { user } = useAuth();
  const accounts = getUserAccounts(user.id);
  const [accountId, setAccountId] = useState(accounts[0]?.id || "");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const account = accounts.find((a) => a.id === accountId);

  const txs = useMemo(() => {
    if (!account) return [];
    return listTransactions()
      .filter((t) => t.accountId === account.id)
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
  }, [account, from, to]);

  const handleDownload = () => {
    if (!account) return toast.error("Select an account.");
    if (!txs.length) return toast.error("No transactions in this period.");
    downloadStatement({
      user,
      account,
      transactions: txs,
      range: { from, to },
    });
    toast.success("Statement downloaded.");
  };

  return (
    <AppShell role="customer">
      <header className="mb-6">
        <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
          Statement
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Download a PDF statement of your activity.
        </p>
      </header>

      <Card className="mb-4">
        <CardHeader>
          <CardTitle className="text-base">Select period</CardTitle>
        </CardHeader>
        <CardContent className="grid md:grid-cols-4 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Account</Label>
            <Select value={accountId} onValueChange={setAccountId}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {accounts.map((a) => (
                  <SelectItem key={a.id} value={a.id}>
                    {a.accountNumber} · {a.accountType}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">From</Label>
            <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">To</Label>
            <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
          <div className="flex items-end">
            <Button onClick={handleDownload} className="w-full">
              <FileDown className="size-4 mr-2" /> Download PDF
            </Button>
          </div>
        </CardContent>
      </Card>

      <TransactionTable transactions={txs} />
    </AppShell>
  );
}
