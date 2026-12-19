import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { askQuestion } from "../controllers/chatController.js";

const router = Router();

router.use(requireAuth);

router.post("/ask", askQuestion);

export default router;