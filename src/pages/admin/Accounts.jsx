import { useMemo, useState } from "react";
import AppShell from "@/components/layout/AppShell";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import PagerControls from "@/components/banking/PagerControls";
import { useAllAccounts, useAllUsers } from "@/hooks/useBank";
import { dateShort, money } from "@/lib/format";
import { Search } from "lucide-react";

const PAGE_SIZE = 10;

export default function AdminAccounts() {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  const { data: users = [], isLoading: loadingUsers } = useAllUsers();
  const { data: rawAccounts = [], isLoading: loadingAccounts } = useAllAccounts();

  const usersById = useMemo(() => Object.fromEntries(users.map((u) => [u.id, u])), [users]);
  const accounts = useMemo(() => {
    return rawAccounts
      .map((a) => ({ ...a, owner: usersById[a.userId] }))
      .filter((a) => {
        if (!q) return true;
        const t = q.toLowerCase();
        return (
          a.accountNumber.toLowerCase().includes(t) ||
          a.owner?.name?.toLowerCase().includes(t) ||
          a.owner?.email?.toLowerCase().includes(t)
        );
      });
  }, [q, rawAccounts, usersById]);

  if (loadingUsers || loadingAccounts) {
    return (
      <AppShell role="admin">
        <div className="flex items-center justify-center min-h-[50vh]">
          <p className="text-muted-foreground">Loading accounts...</p>
        </div>
      </AppShell>
    );
  }

  const start = (page - 1) * PAGE_SIZE;
  const pageItems = accounts.slice(start, start + PAGE_SIZE);

  return (
    <AppShell role="admin">
      <header className="mb-6 flex flex-col md:flex-row md:items-end md:justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
            Accounts
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            All accounts across the bank.
          </p>
        </div>
        <div className="relative md:w-72">
          <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search number, name, email"
            className="pl-9"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </header>

      <div className="rounded-md border bg-card overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Account #</TableHead>
              <TableHead>Owner</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Opened</TableHead>
              <TableHead className="text-right">Balance</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pageItems.map((a) => (
              <TableRow key={a.id}>
                <TableCell className="font-mono text-xs">
                  {a.accountNumber}
                </TableCell>
                <TableCell>
                  <div className="font-medium">{a.owner?.name || "—"}</div>
                  <div className="text-xs text-muted-foreground">
                    {a.owner?.email}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="secondary" className="capitalize">
                    {a.accountType}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="capitalize">
                    {a.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm">{dateShort(a.createdAt)}</TableCell>
                <TableCell className="text-right font-medium">
                  {money(a.balance)}
                </TableCell>
              </TableRow>
            ))}
            {!pageItems.length && (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                  No accounts found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <PagerControls
        page={page}
        pageSize={PAGE_SIZE}
        total={accounts.length}
        onPageChange={setPage}
      />
    </AppShell>
  );
}
