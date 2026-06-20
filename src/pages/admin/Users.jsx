import { useMemo, useState } from "react";
import { toast } from "sonner";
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import PagerControls from "@/components/banking/PagerControls";
import { useAllUsers, useSetUserStatus, useDeleteUser } from "@/hooks/useBank";
import { dateShort } from "@/lib/format";
import { Search, Ban, CheckCircle2, Trash2 } from "lucide-react";

const PAGE_SIZE = 8;

export default function AdminUsers() {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  const { data: rawUsers = [], isLoading } = useAllUsers();
  const setStatusMutation = useSetUserStatus();
  const deleteMutation = useDeleteUser();

  const users = useMemo(
    () =>
      rawUsers.filter((u) => {
        if (!q) return true;
        const t = q.toLowerCase();
        return (
          u.name.toLowerCase().includes(t) || u.email.toLowerCase().includes(t)
        );
      }),
    [rawUsers, q]
  );

  if (isLoading) {
    return (
      <AppShell role="admin">
        <div className="flex items-center justify-center min-h-[50vh]">
          <p className="text-muted-foreground">Loading users...</p>
        </div>
      </AppShell>
    );
  }

  const start = (page - 1) * PAGE_SIZE;
  const pageItems = users.slice(start, start + PAGE_SIZE);

  return (
    <AppShell role="admin">
      <header className="mb-6 flex flex-col md:flex-row md:items-end md:justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
            Users
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Block, unblock, or delete customer accounts.
          </p>
        </div>
        <div className="relative md:w-72">
          <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search name or email"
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
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pageItems.map((u) => (
              <TableRow key={u.id}>
                <TableCell className="font-medium">{u.name}</TableCell>
                <TableCell className="text-muted-foreground">{u.email}</TableCell>
                <TableCell>
                  <Badge variant={u.role === "admin" ? "default" : "secondary"}>
                    {u.role}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className={
                      u.status === "blocked"
                        ? "bg-destructive/10 text-destructive border-destructive/20"
                        : "bg-success/10 text-success border-success/20"
                    }
                  >
                    {u.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm">{dateShort(u.createdAt)}</TableCell>
                <TableCell className="text-right">
                  {u.role === "admin" ? (
                    <span className="text-xs text-muted-foreground">—</span>
                  ) : (
                    <div className="flex gap-2 justify-end">
                      {u.status === "active" ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={async () => {
                            try {
                              await setStatusMutation.mutateAsync({ userId: u.id, status: "blocked" });
                              toast.success(`Blocked ${u.name}.`);
                            } catch (e) {
                              toast.error(e.message);
                            }
                          }}
                        >
                          <Ban className="size-4 mr-1" /> Block
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={async () => {
                            try {
                              await setStatusMutation.mutateAsync({ userId: u.id, status: "active" });
                              toast.success(`Unblocked ${u.name}.`);
                            } catch (e) {
                              toast.error(e.message);
                            }
                          }}
                        >
                          <CheckCircle2 className="size-4 mr-1" /> Unblock
                        </Button>
                      )}
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="destructive" size="sm">
                            <Trash2 className="size-4 mr-1" /> Delete
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete {u.name}?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This permanently removes the user, their accounts,
                              and all associated transactions. This cannot be
                              undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={async () => {
                                try {
                                  await deleteMutation.mutateAsync(u.id);
                                  toast.success(`Deleted ${u.name}.`);
                                } catch (e) {
                                  toast.error(e.message);
                                }
                              }}
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {!pageItems.length && (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                  No users found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <PagerControls
        page={page}
        pageSize={PAGE_SIZE}
        total={users.length}
        onPageChange={setPage}
      />
    </AppShell>
  );
}
