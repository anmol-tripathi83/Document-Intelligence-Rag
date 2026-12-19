import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import documentRoutes from "./routes/documentRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "PDF Intelligence RAG Backend",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/documents", documentRoutes);
app.use("/api/chat", chatRoutes);

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ error: "PDF must be 10 MB or smaller." });
    }
    return res.status(400).json({ error: err.message });
  }

  console.error("Unhandled server error:", err.message);
  return res.status(err.status || 500).json({
    error: err.message || "Internal server error",
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});