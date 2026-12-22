import express from "express";
import cors from "cors";
import taskRoutes from "./routes/tasks.routes.js";

const app = express();

app.use(
  cors({
    origin: process.env.WEB_ORIGIN || "http://localhost:3000",
  })
);

app.use(express.json());
app.use("/tasks", taskRoutes);

app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "tulip API is running",
    });
});

export default app;