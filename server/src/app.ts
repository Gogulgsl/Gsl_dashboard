import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import path from "path";
import authRouter from "./routes/auth.js";
import { requireAuth } from "./middleware/auth.js";
import academicYearsRouter from "./routes/academic-years.js";
import overviewRouter from "./routes/overview.js";
import schoolsRouter from "./routes/schools.js";
import zonesRouter from "./routes/zones.js";
import quizResultsRouter from "./routes/quiz-results.js";
import documentationRouter from "./routes/documentation.js";
import comparisonRouter from "./routes/comparison.js";
import teamsRouter from "./routes/teams.js";
import stemRouter from "./routes/stem.js";

const app = express();

app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:5174"],
    credentials: true,
  })
);

app.use(express.json());

// Public routes
app.use("/api/auth", authRouter);

app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ status: "ok" });
});

// Protected routes
app.use("/api/academic-years", requireAuth, academicYearsRouter);
app.use("/api/overview", requireAuth, overviewRouter);
app.use("/api/schools", requireAuth, schoolsRouter);
app.use("/api/zones", requireAuth, zonesRouter);
app.use("/api/quiz-results", requireAuth, quizResultsRouter);
app.use("/api/documentation", requireAuth, documentationRouter);
app.use("/api/comparison", requireAuth, comparisonRouter);
app.use("/api/teams", requireAuth, teamsRouter);
app.use("/api/stem", requireAuth, stemRouter);

// Serve frontend in production
if (process.env.NODE_ENV === "production") {
  const clientDist = path.resolve(__dirname, "../../client/dist");
  app.use(express.static(clientDist));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

// Error handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Unhandled error:", err);
  res.status(500).json({
    error: "Internal server error",
    message: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

export default app;
