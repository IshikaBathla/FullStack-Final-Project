import { RequestHandler } from "express";

interface EnvironmentStatus {
  environment: "blue" | "green";
  version: string;
  commit: string;
  status: "active" | "idle" | "deploying";
  uptime: string;
  healthStatus: "healthy" | "degraded" | "down";
  requestsPerMin: number;
  errorRate: number;
  avgLatency: number;
  lastDeployed: string;
  deployedAt: Date;
}

interface HealthCheckResult {
  name: string;
  endpoint: string;
  status: "pass" | "fail" | "pending";
  responseTime: number;
}

// In-memory state (would be persisted in production)
let deploymentState = {
  blue: {
    environment: "blue" as const,
    version: "v2.1.0",
    commit: "abc1234",
    status: "active" as const,
    uptime: "15d 3h 42m",
    healthStatus: "healthy" as const,
    requestsPerMin: 1250,
    errorRate: 0.02,
    avgLatency: 145,
    lastDeployed: "2 days ago",
    deployedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
  },
  green: {
    environment: "green" as const,
    version: "v2.2.0",
    commit: "def5678",
    status: "idle" as const,
    uptime: "2h 15m",
    healthStatus: "healthy" as const,
    requestsPerMin: 0,
    errorRate: 0,
    avgLatency: 120,
    lastDeployed: "2 hours ago",
    deployedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
  },
};

interface DeploymentStatusResponse {
  blue: EnvironmentStatus;
  green: EnvironmentStatus;
  lastSwap?: Date;
}

export const handleDeploymentStatus: RequestHandler = (_req, res) => {
  const response: DeploymentStatusResponse = {
    blue: deploymentState.blue,
    green: deploymentState.green,
  };

  res.json(response);
};

interface SwapTrafficRequest {
  sourceEnvironment: "blue" | "green";
  targetEnvironment: "blue" | "green";
  reason?: string;
}

export const handleSwapTraffic: RequestHandler = (req, res) => {
  try {
    const { sourceEnvironment } = req.body as SwapTrafficRequest;

    if (!sourceEnvironment || !["blue", "green"].includes(sourceEnvironment)) {
      return res.status(400).json({
        error: "Invalid sourceEnvironment",
        message: "sourceEnvironment must be 'blue' or 'green'",
      });
    }

    // Validate green environment is healthy before swap
    const greenEnv = deploymentState.green;
    if (greenEnv.healthStatus !== "healthy") {
      return res.status(400).json({
        error: "Invalid environment state",
        message: "Target environment must be healthy before swap",
      });
    }

    // Perform swap
    const tempBlue = deploymentState.blue;
    const tempGreen = deploymentState.green;

    deploymentState.blue = {
      ...tempGreen,
      environment: "blue",
      status: "active",
      lastDeployed: "just now",
      deployedAt: new Date(),
    };

    deploymentState.green = {
      ...tempBlue,
      environment: "green",
      status: "idle",
      requestsPerMin: 0,
      errorRate: 0,
      lastDeployed: "previous version",
      deployedAt: tempBlue.deployedAt,
    };

    res.json({
      success: true,
      message: "Traffic swap initiated successfully",
      deployment: {
        blue: deploymentState.blue,
        green: deploymentState.green,
      },
    });
  } catch (error) {
    res.status(500).json({
      error: "Swap failed",
      message: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const handleDeploymentHistory: RequestHandler = (_req, res) => {
  const history = [
    {
      id: 1,
      version: "v2.2.0",
      environment: "green",
      commit: "def5678",
      timestamp: "2024-01-15T14:30:45Z",
      status: "healthy",
    },
    {
      id: 2,
      version: "v2.1.0",
      environment: "blue",
      commit: "abc1234",
      timestamp: "2024-01-13T09:15:22Z",
      status: "healthy",
    },
    {
      id: 3,
      version: "v2.0.5",
      environment: "green",
      commit: "ghi9012",
      timestamp: "2024-01-11T16:45:30Z",
      status: "healthy",
    },
    {
      id: 4,
      version: "v2.0.4",
      environment: "blue",
      commit: "jkl3456",
      timestamp: "2024-01-09T11:20:15Z",
      status: "healthy",
    },
  ];

  res.json({ deployments: history });
};

export const handleHealthChecks: RequestHandler = (_req, res) => {
  const checks: HealthCheckResult[] = [
    {
      name: "API Health",
      endpoint: "/api/health",
      status: "pass",
      responseTime: 42,
    },
    {
      name: "Database Connection",
      endpoint: "/api/db-health",
      status: "pass",
      responseTime: 87,
    },
    {
      name: "Frontend Assets",
      endpoint: "/health",
      status: "pass",
      responseTime: 12,
    },
    {
      name: "Auth Service",
      endpoint: "/api/auth-health",
      status: "pass",
      responseTime: 156,
    },
  ];

  res.json({ checks, timestamp: new Date().toISOString() });
};

interface RollbackRequest {
  toVersion: string;
  reason?: string;
}

export const handleRollback: RequestHandler = (req, res) => {
  try {
    const { toVersion } = req.body as RollbackRequest;

    if (!toVersion) {
      return res.status(400).json({
        error: "Missing required field",
        message: "toVersion is required",
      });
    }

    // In production, this would trigger a deployment to a previous version
    res.json({
      success: true,
      message: `Rollback to ${toVersion} initiated`,
      deployment: {
        blue: deploymentState.blue,
        green: deploymentState.green,
      },
    });
  } catch (error) {
    res.status(500).json({
      error: "Rollback failed",
      message: error instanceof Error ? error.message : "Unknown error",
    });
  }
};
