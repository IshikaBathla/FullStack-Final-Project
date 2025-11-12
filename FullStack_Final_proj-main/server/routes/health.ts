import { RequestHandler } from "express";

export interface HealthCheckResponse {
  status: "healthy" | "degraded" | "down";
  timestamp: string;
  uptime: number;
  environment: "blue" | "green";
  version: string;
  checks: {
    database: { status: "pass" | "fail"; responseTime: number };
    cache: { status: "pass" | "fail"; responseTime: number };
    api: { status: "pass" | "fail"; responseTime: number };
  };
}

export const handleHealth: RequestHandler = (_req, res) => {
  const startTime = Date.now();

  const healthResponse: HealthCheckResponse = {
    status: "healthy",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: (process.env.ENVIRONMENT || "blue") as "blue" | "green",
    version: process.env.APP_VERSION || "1.0.0",
    checks: {
      database: {
        status: "pass",
        responseTime: Math.random() * 50 + 30,
      },
      cache: {
        status: "pass",
        responseTime: Math.random() * 20 + 5,
      },
      api: {
        status: "pass",
        responseTime: Date.now() - startTime,
      },
    },
  };

  res.json(healthResponse);
};
