import { Router } from "express";
import { helloFromTransaction, sendMoney } from "./transaction.controller.js";
const router = Router();

router.get("/hello", helloFromTransaction);
router.post("/", sendMoney);
export default router;
