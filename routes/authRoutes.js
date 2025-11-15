import express from "express";
import { register, login, getMe } from "../controllers/authController.js";
import authMiddleware from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", authMiddleware, getMe);

// router.get("/register", (req, res) => {
//   res.send("Use POST /api/auth/register to register a new user");
// });

export default router;