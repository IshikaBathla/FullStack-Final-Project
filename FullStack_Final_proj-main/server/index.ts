import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import { handleHealth } from "./routes/health";
import {
  handleDeploymentStatus,
  handleSwapTraffic,
  handleDeploymentHistory,
  handleHealthChecks,
  handleRollback,
} from "./routes/deployment";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Health & Status endpoints
  app.get("/health", handleHealth);
  app.get("/api/health", handleHealth);

  // Deployment endpoints
  app.get("/api/deployment/status", handleDeploymentStatus);
  app.post("/api/deployment/swap", handleSwapTraffic);
  app.get("/api/deployment/history", handleDeploymentHistory);
  app.get("/api/health-checks", handleHealthChecks);
  app.post("/api/deployment/rollback", handleRollback);

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  return app;
}
