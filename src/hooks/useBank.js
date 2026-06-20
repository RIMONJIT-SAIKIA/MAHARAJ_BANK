import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getUserAccounts, listAccounts, openAccount } from "@/services/accountsService";
import { listTransactions, getAccountTransactions, deposit, withdraw } from "@/services/transactionsService";
import { transfer } from "@/services/transferService";
import { listUsers } from "@/services/authService";
import { setUserStatus, deleteUser } from "@/services/adminService";

export function useUserAccounts(userId, options = {}) {
  return useQuery({
    queryKey: ["accounts", userId],
    queryFn: () => getUserAccounts(userId),
    enabled: !!userId && (options.enabled ?? true),
    ...options,
  });
}

export function useAllAccounts() {
  return useQuery({
    queryKey: ["accounts"],
    queryFn: listAccounts,
  });
}

export function useAllTransactions() {
  return useQuery({
    queryKey: ["transactions"],
    queryFn: listTransactions,
  });
}

export function useAccountTransactions(accountId) {
  return useQuery({
    queryKey: ["transactions", accountId],
    queryFn: () => getAccountTransactions(accountId),
    enabled: !!accountId,
  });
}

export function useAllUsers() {
  return useQuery({
    queryKey: ["users"],
    queryFn: listUsers,
  });
}

export function useOpenAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: openAccount,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
    },
  });
}

export function useDeposit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deposit,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}

export function useWithdraw() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: withdraw,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}

export function useTransfer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: transfer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}

export function useSetUserStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, status }) => setUserStatus(userId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}
