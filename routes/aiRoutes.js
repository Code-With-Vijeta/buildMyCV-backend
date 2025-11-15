// ./routes/aiRoutes.js

import express from "express";
import { getAiSuggestions } from "../controllers/aiController.js";

const router = express.Router();

router.post("/", getAiSuggestions);

export default router;