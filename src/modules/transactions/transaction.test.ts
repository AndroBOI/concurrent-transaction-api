import { describe, it, expect, beforeAll, beforeEach, afterAll } from "vitest";
import request from "supertest";
import { sql } from "drizzle-orm";
import app from "../../app.js";
import { db } from "../../db/index.js";
import { accounts, transfers } from "../../db/schema.js";

beforeAll(() => {
  // safety: never run against a non-test database
  if (!process.env.DATABASE_URL?.includes("test")) {
    throw new Error("Refusing to run tests on a non-test database");
  }
});

beforeEach(async () => {
  // reset to the same known state before every test
  await db.execute(sql`TRUNCATE transfers, accounts RESTART IDENTITY CASCADE`);
  await db.insert(accounts).values([
    { name: "Alice", balance: 1000 }, // id 1
    { name: "Bob", balance: 0 }, // id 2
  ]);
});

afterAll(async () => {
  await db.$client.end(); // close the connection pool so vitest can exit
});

const getBalances = async () => {
  const rows = await db.select().from(accounts).orderBy(accounts.id);
  return rows.map((r) => r.balance);
};

describe("POST /transactions", () => {
  it("moves money and records history", async () => {
    const res = await request(app)
      .post("/transactions")
      .send({ from: 1, to: 2, amount: 300 });

    expect(res.status).toBe(201);
    expect(await getBalances()).toEqual([700, 300]);
    expect(await db.select().from(transfers)).toHaveLength(1);
  });

  it("rejects insufficient funds", async () => {
    const res = await request(app)
      .post("/transactions")
      .send({ from: 1, to: 2, amount: 5000 });

    expect(res.status).toBe(422);
    expect(await getBalances()).toEqual([1000, 0]); // nothing changed
  });

  it("rejects invalid input", async () => {
    const res = await request(app)
      .post("/transactions")
      .send({ from: 1, to: 1, amount: -5 });

    expect(res.status).toBe(400);
  });

  it("returns 404 for a missing account", async () => {
    const res = await request(app)
      .post("/transactions")
      .send({ from: 1, to: 999, amount: 10 });

    expect(res.status).toBe(404);
  });
});

describe("concurrency", () => {
  it("30 parallel transfers of 100 from 1000: exactly 10 succeed", async () => {
    const responses = await Promise.all(
      Array.from({ length: 30 }, () =>
        request(app)
          .post("/transactions")
          .send({ from: 1, to: 2, amount: 100 }),
      ),
    );

    const ok = responses.filter((r) => r.status === 201).length;

    expect(ok).toBe(10);
    expect(await getBalances()).toEqual([0, 1000]);
    expect(await db.select().from(transfers)).toHaveLength(10);
  });
});
