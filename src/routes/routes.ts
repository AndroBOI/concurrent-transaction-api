import { Router } from "express";

import accountRoutes from "../modules/accounts/account.routes.js";
import transactionRoutes from "../modules/transactions/transaction.route.js";

const router = Router();

router.use("/accounts", accountRoutes);
router.use("/transactions", transactionRoutes);

export default router;
