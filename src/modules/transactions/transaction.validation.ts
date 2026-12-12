import z from "zod";

export const transferSchema = z
  .object({
    from: z.number().int().positive(),
    to: z.number().int().positive(),
    amount: z.number().int().positive(),
  })
  .refine((d) => d.from !== d.to, {
    message: "Cannot transfer to same account",
  });
