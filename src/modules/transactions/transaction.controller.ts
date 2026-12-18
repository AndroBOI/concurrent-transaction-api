import type { Request, Response } from "express";
import { db } from "../../db/index.js";
import { eq, inArray, sql } from "drizzle-orm";
import { transferSchema } from "./transaction.validation.js";
import { accounts, transfers } from "../../db/schema.js";

class TransferError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export const helloFromTransaction = (req: Request, res: Response) => {
  return res.json({
    message: "hello from Transaction",
  });
};

export const sendMoney = async (req: Request, res: Response) => {
  const parsed = transferSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues });
  }

  const { from, to, amount } = parsed.data;

  try {
    const transfer = await db.transaction(async (tx) => {
      const locked = await tx
        .select()
        .from(accounts)
        .where(inArray(accounts.id, [from, to]))
        .orderBy(accounts.id)
        .for("update");

      const sender = locked.find((a) => a.id === from);
      const receiver = locked.find((a) => a.id === to);

      if (!sender || !receiver) {
        throw new TransferError(404, "Account not found");
      }

      if (sender.balance < amount) {
        throw new TransferError(422, "Insufficient funds");
      }

      await tx
        .update(accounts)
        .set({ balance: sql`${accounts.balance} - ${amount}` })
        .where(eq(accounts.id, from));

      await tx
        .update(accounts)
        .set({ balance: sql`${accounts.balance} + ${amount}` })
        .where(eq(accounts.id, to));

      const [row] = await tx
        .insert(transfers)
        .values({
          fromAccountId: from,
          toAccountId: to,
          amount,
          status: "completed",
        })
        .returning();

      return row;
    });
    return res.status(201).json(transfer);
  } catch (err) {
    if (err instanceof TransferError) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
};
