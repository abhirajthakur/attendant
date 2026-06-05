import cors from "cors";
import express from "express";
import env from "./config/env.js";
import { errorHandler } from "./middleware/errorHandler.js";
import chatRouter from "./routes/chat.routes.js";

const app: express.Application = express();

app.use(express.json());
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    methods: ["GET", "POST"],
  }),
);

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});
app.use("/api/chat", chatRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.use(errorHandler);

export default app;
