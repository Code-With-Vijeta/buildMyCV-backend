// ... existing imports ...
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import resumeRoutes from "./routes/resumeRoutes.js";
import path from "path";
import aiRoutes from "./routes/aiRoutes.js";

dotenv.config();
const app = express();

// Middlewares
app.use(express.json({ limit: "10mb" }));

// Configure CORS for frontend + credentials
app.use(cors({
  origin: [
    'http://localhost:5173', // local Vite dev
    'https://build-my-cv-frontend.vercel.app' // Vercel production
  ],
  credentials: true
}));


// static uploads folder (images)
app.use("/uploads", express.static(path.resolve("uploads")));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/resumes", resumeRoutes);
app.use("/api/ai-suggestions", aiRoutes);

// default
app.get("/", (req, res) => res.send("Resume Builder Backend Running 🚀"));

// connect db & start server
const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});
