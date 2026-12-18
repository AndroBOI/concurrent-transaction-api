import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../../app.js";

describe("GET /transactions/hello", () => {
  it("returns the hello message", async () => {
    const res = await request(app).get("/transactions/hello");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ message: "hello from Transaction" });
  });
});
