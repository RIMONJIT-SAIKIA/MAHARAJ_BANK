import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Wallet } from "lucide-react";
import { money } from "@/lib/format";

export default function AccountCard({ account }) {
  return (
    <Card className="overflow-hidden shadow-card-soft border-border/60">
      <div className="bg-gradient-primary text-primary-foreground p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wallet className="size-5" />
            <span className="text-sm uppercase tracking-wide opacity-80">
              {account.accountType} account
            </span>
          </div>
          <Badge variant="secondary" className="capitalize">
            {account.status}
          </Badge>
        </div>
        <div className="mt-6">
          <div className="text-xs opacity-70">Available balance</div>
          <div className="text-3xl font-semibold mt-1">{money(account.balance)}</div>
        </div>
      </div>
      <CardContent className="py-3 flex items-center justify-between text-sm">
        <span className="text-muted-foreground">Account number</span>
        <span className="font-mono">{account.accountNumber}</span>
      </CardContent>
    </Card>
  );
}
