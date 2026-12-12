import type { Request, Response } from "express";
import { db } from "../../db/index.js";
import { eq, sql } from "drizzle-orm";
import { transferSchema } from "./transaction.validation.js";
import { accounts } from "../../db/schema.js";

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
    const [sender] = await db
      .select()
      .from(accounts)
      .where(eq(accounts.id, from));
    const [receiver] = await db
      .select()
      .from(accounts)
      .where(eq(accounts.id, to));

    if (!sender || !receiver) {
      return res.status(404).json({ error: "Account not found" });
    }

    if (sender.balance < amount) {
      return res.status(422).json({ error: "Insufficient funds" });
    }

    await db
      .update(accounts)
      .set({ balance: sender.balance - amount })
      .where(eq(accounts.id, from));
    await db
      .update(accounts)
      .set({ balance: sql`${accounts.balance} + ${amount}` })
      .where(eq(accounts.id, to));

    return res.status(200).json({ message: "Transfer successful" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
};
