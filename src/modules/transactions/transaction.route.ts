import { Router } from "express";
import { helloFromTransaction } from "./transaction.controller.js";
const router = Router();

router.get("/hello", helloFromTransaction);

export default router;
