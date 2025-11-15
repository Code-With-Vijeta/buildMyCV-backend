// ... existing imports ...
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import resumeRoutes from "./routes/resumeRoutes.js";
import path from "path";

// Add this new import for your AI routes
import aiRoutes from "./routes/aiRoutes.js";

dotenv.config();
const app = express();

// Middlewares
app.use(cors());
app.use(express.json({ limit: "10mb" }));

// static uploads folder (images)
app.use("/uploads", express.static(path.resolve("uploads")));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/resumes", resumeRoutes);

// Add the new route for AI suggestions
app.use("/api/ai-suggestions", aiRoutes);

// default
app.get("/", (req, res) => res.send("Resume Builder Backend Running 🚀"));

// connect db & start server
const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});