import { Router } from "express";
import {
  createAccount,
  getAccounts,
  getAccountById,
} from "./account.controller.js";

const router = Router();

router.post("/", createAccount);
router.get("/", getAccounts);
router.get("/:id", getAccountById);

export default router;
