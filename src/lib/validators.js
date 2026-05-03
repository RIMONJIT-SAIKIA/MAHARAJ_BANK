import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email").max(255),
  password: z.string().min(6, "At least 6 characters").max(72),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(80),
  email: z.string().trim().email("Enter a valid email").max(255),
  password: z.string().min(6, "At least 6 characters").max(72),
});

export const amountSchema = z.object({
  amount: z
    .preprocess(
      (v) => (v === "" || v === null ? undefined : Number(v)),
      z.number({ invalid_type_error: "Enter a number" }).positive("Must be > 0").max(1_000_000)
    ),
});

export const transferSchema = z.object({
  fromAccountId: z.string().min(1, "Choose an account"),
  toAccountNumber: z
    .string()
    .trim()
    .min(4, "Enter a valid account number")
    .max(40),
  amount: z.preprocess(
    (v) => (v === "" || v === null ? undefined : Number(v)),
    z.number({ invalid_type_error: "Enter a number" }).positive("Must be > 0").max(1_000_000)
  ),
});
