import { z } from "zod";

export const signUpSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2).max(80).optional()
});

export const studentConfirmationSchema = z.object({
  isStudent: z.boolean()
});

export const transactionSchema = z.object({
  amount: z.coerce.number().positive(),
  type: z.enum(["INCOME", "EXPENSE"]),
  category: z.string().min(2).max(60),
  description: z.string().max(140).optional(),
  occurredAt: z.string().min(1)
});

export const investmentSchema = z.object({
  assetName: z.string().min(2).max(120),
  symbol: z.string().min(1).max(12),
  quantity: z.coerce.number().positive(),
  buyPrice: z.coerce.number().positive(),
  boughtAt: z.string().min(1)
});
