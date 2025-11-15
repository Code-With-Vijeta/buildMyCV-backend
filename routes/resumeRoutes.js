// ./routes/resumeRoutes.js - CORRECTED

import express from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import {
    createResume,
    getUserResumes,
    getResumeById,
    updateResume,
    deleteResume
} from "../controllers/resumeController.js";

const router = express.Router();

// --- All routes below this line will require authentication ---
// All routes registered after this line will use authMiddleware
router.use(authMiddleware);

// Protected routes for a logged-in user's own resumes
router.post("/", createResume);
router.get("/", getUserResumes); // Get all resumes for the current user

// 🎯 FIX: Move the GET by ID route here, below the middleware 🎯
// Now, authMiddleware runs first, populating req.user
router.get("/:id", getResumeById); 

router.put("/:id", updateResume);
router.delete("/:id", deleteResume);

export default router;