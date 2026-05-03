import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { money, dateTime } from "@/lib/format";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react";

export default function TransactionTable({ transactions, showAccount, accountsById }) {
  if (!transactions.length) {
    return (
      <div className="text-center text-muted-foreground py-10 text-sm">
        No transactions to display.
      </div>
    );
  }
  return (
    <div className="rounded-md border bg-card overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Type</TableHead>
            {showAccount && <TableHead>Account</TableHead>}
            <TableHead>Reference</TableHead>
            <TableHead className="text-right">Amount</TableHead>
            <TableHead className="text-right">Balance after</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {transactions.map((t) => {
            const isIn = t.type === "deposit";
            return (
              <TableRow key={t.id}>
                <TableCell className="whitespace-nowrap text-sm">
                  {dateTime(t.createdAt)}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={isIn ? "secondary" : "outline"}
                    className={
                      isIn
                        ? "bg-success/15 text-success border-success/20"
                        : "bg-destructive/10 text-destructive border-destructive/20"
                    }
                  >
                    <span className="flex items-center gap-1">
                      {isIn ? (
                        <ArrowDownLeft className="size-3" />
                      ) : (
                        <ArrowUpRight className="size-3" />
                      )}
                      {t.transferId ? (isIn ? "transfer-in" : "transfer-out") : t.type}
                    </span>
                  </Badge>
                </TableCell>
                {showAccount && (
                  <TableCell className="font-mono text-xs">
                    {accountsById?.[t.accountId]?.accountNumber || "—"}
                  </TableCell>
                )}
                <TableCell className="font-mono text-xs text-muted-foreground">
                  {t.counterpartyAccount || "—"}
                </TableCell>
                <TableCell
                  className={
                    "text-right font-medium " +
                    (isIn ? "text-success" : "text-destructive")
                  }
                >
                  {isIn ? "+" : "−"}
                  {money(t.amount)}
                </TableCell>
                <TableCell className="text-right">{money(t.balanceAfter)}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
