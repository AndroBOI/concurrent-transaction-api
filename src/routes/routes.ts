import { Router } from "express";

import accountRoutes from "../modules/accounts/account.routes.js";


const router = Router();

router.use("/accounts", accountRoutes);


export default router;
