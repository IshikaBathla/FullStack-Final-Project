import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Clock,
  GitBranch,
  Loader,
  RefreshCw,
  Server,
  TrendingUp,
  Zap,
} from "lucide-react";

interface DeploymentStatus {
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
}

interface HealthCheck {
  name: string;
  endpoint: string;
  status: "pass" | "fail" | "pending";
  responseTime: number;
}

export default function Dashboard() {
  const [blue, setBlue] = useState<DeploymentStatus>({
    environment: "blue",
    version: "v2.1.0",
    commit: "abc1234",
    status: "active",
    uptime: "15d 3h 42m",
    healthStatus: "healthy",
    requestsPerMin: 1250,
    errorRate: 0.02,
    avgLatency: 145,
    lastDeployed: "2 days ago",
  });

  const [green, setGreen] = useState<DeploymentStatus>({
    environment: "green",
    version: "v2.2.0",
    commit: "def5678",
    status: "idle",
    uptime: "2h 15m",
    healthStatus: "healthy",
    requestsPerMin: 0,
    errorRate: 0,
    avgLatency: 120,
    lastDeployed: "2 hours ago",
  });

  const [healthChecks, setHealthChecks] = useState<HealthCheck[]>([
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
  ]);

  const [deploymentHistory, setDeploymentHistory] = useState([
    {
      id: 1,
      version: "v2.2.0",
      environment: "green",
      commit: "def5678",
      timestamp: "2024-01-15 14:30:45",
      status: "healthy",
    },
    {
      id: 2,
      version: "v2.1.0",
      environment: "blue",
      commit: "abc1234",
      timestamp: "2024-01-13 09:15:22",
      status: "healthy",
    },
    {
      id: 3,
      version: "v2.0.5",
      environment: "green",
      commit: "ghi9012",
      timestamp: "2024-01-11 16:45:30",
      status: "healthy",
    },
    {
      id: 4,
      version: "v2.0.4",
      environment: "blue",
      commit: "jkl3456",
      timestamp: "2024-01-09 11:20:15",
      status: "healthy",
    },
  ]);

  const [isSwapping, setIsSwapping] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleSwapTraffic = () => {
    setIsSwapping(true);
    setTimeout(() => {
      // Simulate traffic swap
      const tempBlue = blue;
      const tempGreen = green;
      setBlue({ ...tempGreen, environment: "blue", status: "active" });
      setGreen({ ...tempBlue, environment: "green", status: "idle" });
      setIsSwapping(false);
    }, 2000);
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border sticky top-0 bg-background/95 backdrop-blur-sm z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/" className="p-2 hover:bg-muted rounded-lg transition">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-2xl font-bold gradient-text">
              Deployment Dashboard
            </h1>
          </div>
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="p-2 hover:bg-muted rounded-lg transition disabled:opacity-50"
          >
            <RefreshCw
              className={`w-5 h-5 ${isRefreshing ? "animate-spin" : ""}`}
            />
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Environment Status Cards */}
        <div className="grid md:grid-cols-2 gap-6">
          {[blue, green].map((env) => (
            <div
              key={env.environment}
              className="border border-border rounded-xl overflow-hidden"
            >
              {/* Header */}
              <div
                className={`px-6 py-4 border-b border-border ${
                  env.environment === "blue"
                    ? "bg-primary/10 border-primary/20"
                    : "bg-secondary/10 border-secondary/20"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-4 h-4 rounded-full ${
                        env.status === "active"
                          ? env.environment === "blue"
                            ? "bg-primary animate-pulse"
                            : "bg-secondary animate-pulse"
                          : "bg-muted"
                      }`}
                    ></div>
                    <h2 className="text-xl font-bold capitalize">
                      {env.environment}{" "}
                      {env.status === "active" ? "(Production)" : "(Staging)"}
                    </h2>
                  </div>
                  <span className="text-sm font-mono font-semibold">
                    {env.version}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <GitBranch className="w-4 h-4" />
                  <span>{env.commit}</span>
                </div>
              </div>

              {/* Status Grid */}
              <div className="p-6 space-y-4">
                {/* Health Status */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">
                      Health Status
                    </p>
                    <div className="flex items-center gap-2">
                      {env.healthStatus === "healthy" ? (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      ) : env.healthStatus === "degraded" ? (
                        <AlertCircle className="w-5 h-5 text-yellow-500" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-destructive" />
                      )}
                      <span className="font-semibold capitalize">
                        {env.healthStatus}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Uptime</p>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      <span className="font-semibold">{env.uptime}</span>
                    </div>
                  </div>
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-3 gap-3 pt-4 border-t border-border">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">
                      Requests/Min
                    </p>
                    <p className="text-lg font-bold">
                      {env.requestsPerMin.toLocaleString()}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Error Rate</p>
                    <p
                      className={`text-lg font-bold ${env.errorRate > 0.05 ? "text-destructive" : ""}`}
                    >
                      {(env.errorRate * 100).toFixed(2)}%
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Avg Latency</p>
                    <p className="text-lg font-bold">{env.avgLatency}ms</p>
                  </div>
                </div>

                {/* Last Deployed */}
                <div className="pt-4 border-t border-border">
                  <p className="text-xs text-muted-foreground">Last Deployed</p>
                  <p className="font-semibold">{env.lastDeployed}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Traffic Swap Button */}
        <div className="bg-muted/30 rounded-xl p-6 text-center">
          <p className="text-sm text-muted-foreground mb-4">
            Green environment is healthy and ready for promotion. Click below to
            swap traffic from Blue to Green.
          </p>
          <button
            onClick={handleSwapTraffic}
            disabled={isSwapping || green.healthStatus !== "healthy"}
            className="inline-flex items-center justify-center gap-2 px-8 py-3 bg-gradient-to-r from-primary to-secondary text-white rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSwapping ? (
              <>
                <Loader className="w-4 h-4 animate-spin" />
                Swapping...
              </>
            ) : (
              <>
                <ArrowRight className="w-4 h-4" />
                Promote Green to Production
              </>
            )}
          </button>
        </div>

        {/* Health Checks */}
        <div className="border border-border rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-border bg-muted/30">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Activity className="w-5 h-5" />
              Health Checks
            </h3>
          </div>
          <div className="divide-y divide-border">
            {healthChecks.map((check) => (
              <div
                key={check.endpoint}
                className="px-6 py-4 flex items-center justify-between"
              >
                <div className="flex-1">
                  <p className="font-semibold">{check.name}</p>
                  <p className="text-sm text-muted-foreground font-mono">
                    {check.endpoint}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-muted-foreground">
                    {check.responseTime}ms
                  </span>
                  {check.status === "pass" ? (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  ) : check.status === "pending" ? (
                    <Loader className="w-5 h-5 text-yellow-500 animate-spin" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-destructive" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Deployment History */}
        <div className="border border-border rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-border bg-muted/30">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Recent Deployments
            </h3>
          </div>
          <div className="divide-y divide-border overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/20 text-left text-sm">
                  <th className="px-6 py-3 font-semibold">Version</th>
                  <th className="px-6 py-3 font-semibold">Environment</th>
                  <th className="px-6 py-3 font-semibold">Commit</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 font-semibold text-right">
                    Timestamp
                  </th>
                </tr>
              </thead>
              <tbody>
                {deploymentHistory.map((deployment) => (
                  <tr
                    key={deployment.id}
                    className="hover:bg-muted/30 transition"
                  >
                    <td className="px-6 py-4 font-mono font-semibold">
                      {deployment.version}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          deployment.environment === "blue"
                            ? "bg-primary/10 text-primary"
                            : "bg-secondary/10 text-secondary"
                        }`}
                      >
                        {deployment.environment}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-sm">
                      {deployment.commit}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span className="text-sm capitalize">
                          {deployment.status}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right text-sm text-muted-foreground">
                      {deployment.timestamp}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Metrics Section */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Error Trends */}
          <div className="border border-border rounded-xl p-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              Error Rate Trend
            </h3>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium">Blue (Production)</span>
                  <span className="text-sm font-mono">
                    {(blue.errorRate * 100).toFixed(2)}%
                  </span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full"
                    style={{
                      width: `${Math.min(blue.errorRate * 100 * 10, 100)}%`,
                    }}
                  ></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium">Green (Staging)</span>
                  <span className="text-sm font-mono">
                    {(green.errorRate * 100).toFixed(2)}%
                  </span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className="bg-secondary h-2 rounded-full"
                    style={{
                      width: `${Math.min(green.errorRate * 100 * 10, 100)}%`,
                    }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* Latency Comparison */}
          <div className="border border-border rounded-xl p-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5" />
              Latency Comparison
            </h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium">Blue</span>
                  <span className="text-sm font-mono">{blue.avgLatency}ms</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full"
                    style={{
                      width: `${Math.min((blue.avgLatency / 300) * 100, 100)}%`,
                    }}
                  ></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium">Green</span>
                  <span className="text-sm font-mono">
                    {green.avgLatency}ms
                  </span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className="bg-secondary h-2 rounded-full"
                    style={{
                      width: `${Math.min((green.avgLatency / 300) * 100, 100)}%`,
                    }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
