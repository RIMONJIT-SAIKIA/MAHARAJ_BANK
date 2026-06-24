import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ArrowLeftRight } from "lucide-react";

import AppShell from "@/components/layout/AppShell";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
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

import { useAuth } from "@/context/AuthContext";
import { useUserAccounts, useTransfer } from "@/hooks/useBank";
import { transferSchema } from "@/lib/validators";
import { money } from "@/lib/format";
import { useEffect } from "react";

export default function CustomerTransfer() {
  const { user } = useAuth();
  const { data: accounts = [], isLoading } = useUserAccounts(user?.id);
  const transferMutation = useTransfer();

  const form = useForm({
    resolver: zodResolver(transferSchema),
    defaultValues: {
      fromAccountId: "",
      toAccountNumber: "",
      amount: "",
    },
  });

  const fromAccountIdValue = form.watch("fromAccountId");
  useEffect(() => {
    if (accounts.length > 0 && !fromAccountIdValue) {
      form.setValue("fromAccountId", accounts[0].id);
    }
  }, [accounts, fromAccountIdValue, form]);

  const submit = async (data) => {
    try {
      const res = await transferMutation.mutateAsync(data);
      toast.success(
        `Sent ₹${money(data.amount)}. New balance: ₹${money(res.fromBalance)}`
      );
      form.reset({
        fromAccountId: data.fromAccountId,
        toAccountNumber: "",
        amount: "",
      });
    } catch (e) {
      toast.error(e.message);
    }
  };

  const fromId = form.watch("fromAccountId");
  const fromAcc = accounts.find((a) => a.id === fromId);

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
          Transfer money
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Send funds to another NovaBank account instantly.
        </p>
      </header>

      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <ArrowLeftRight className="size-4" /> New transfer
            </CardTitle>
            <CardDescription>
              Both debit and credit happen together — atomic, all-or-nothing.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(submit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label>From account</Label>
                <Select
                  value={form.watch("fromAccountId")}
                  onValueChange={(v) => form.setValue("fromAccountId", v)}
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
                {form.formState.errors.fromAccountId && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.fromAccountId.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label>Recipient account number</Label>
                <Input
                  placeholder="NB1234567890"
                  {...form.register("toAccountNumber")}
                />
                {form.formState.errors.toAccountNumber && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.toAccountNumber.message}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  Try Bob's account or use any seeded account number.
                </p>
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

              <Button type="submit" className="w-full">
                Send transfer
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Source balance</CardTitle>
          </CardHeader>
          <CardContent>
            {fromAcc ? (
              <>
                <div className="text-2xl md:text-3xl font-semibold">
                  {money(fromAcc.balance)}
                </div>
                <div className="text-xs text-muted-foreground mt-2 font-mono">
                  {fromAcc.accountNumber}
                </div>
                <div className="text-xs text-muted-foreground capitalize">
                  {fromAcc.accountType} account
                </div>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">No account selected.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
