import { Link } from "react-router-dom";
import {
  ArrowRight,
  Check,
  Zap,
  Shield,
  BarChart3,
  Layers,
} from "lucide-react";
import { useEffect, useState } from "react";

export default function Index() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled
            ? "bg-background/80 backdrop-blur-md border-b border-border"
            : "bg-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center">
              <Layers className="w-6 h-6 text-white" />
            </div>
            <span className="font-bold text-xl gradient-text">BlueGreen</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <a
              href="#features"
              className="text-sm font-medium hover:text-primary transition"
            >
              Features
            </a>
            <a
              href="#pipeline"
              className="text-sm font-medium hover:text-primary transition"
            >
              Pipeline
            </a>
            <a
              href="#benefits"
              className="text-sm font-medium hover:text-primary transition"
            >
              Benefits
            </a>
            <Link
              to="/dashboard"
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium text-sm hover:bg-primary/90 transition"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-20 overflow-hidden gradient-bg">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary/20 rounded-full blur-3xl"></div>
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="space-y-6 animate-fade-in">
            <div className="inline-block">
              <span className="px-4 py-2 bg-primary/10 border border-primary/20 rounded-full text-sm font-medium text-primary">
                🚀 Production-Ready Deployment
              </span>
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight">
              <span className="gradient-text">Blue/Green</span>
              <br />
              <span>CI/CD Pipeline</span>
            </h1>

            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto">
              Zero-downtime deployments with instant rollback. Deploy your React
              frontend and Node.js backend to AWS Elastic Beanstalk with
              automated testing, health checks, and blue/green traffic
              switching.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
              <Link
                to="/dashboard"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 transition-all hover:shadow-lg"
              >
                View Dashboard <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#pipeline"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 border border-border rounded-lg font-semibold hover:bg-muted transition-all"
              >
                Learn How It Works
              </a>
            </div>
          </div>

          {/* Animated Pipeline Preview */}
          <div className="mt-20 relative">
            <div className="glass-effect rounded-xl p-8 max-w-4xl mx-auto">
              <div className="space-y-6">
                {/* Blue Environment */}
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-3 h-3 bg-primary rounded-full animate-pulse"></div>
                      <span className="font-semibold text-sm">
                        Production (Blue)
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Currently serving traffic
                    </p>
                  </div>
                  <div className="text-right text-xs font-mono text-primary">
                    v2.1.0
                  </div>
                </div>

                {/* Arrow */}
                <div className="flex items-center justify-center">
                  <div className="w-full h-px bg-gradient-to-r from-transparent via-border to-transparent"></div>
                  <ArrowRight className="w-4 h-4 text-primary mx-4 flex-shrink-0" />
                </div>

                {/* Green Environment */}
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-3 h-3 bg-secondary rounded-full animate-pulse"></div>
                      <span className="font-semibold text-sm">
                        Staging (Green)
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      New deployment ready
                    </p>
                  </div>
                  <div className="text-right text-xs font-mono text-secondary">
                    v2.2.0
                  </div>
                </div>

                {/* Swap Arrow */}
                <div className="flex justify-center pt-4">
                  <button className="px-6 py-2 bg-gradient-to-r from-primary to-secondary text-white rounded-lg font-medium text-sm hover:shadow-lg transition-all">
                    ↔️ Swap Traffic
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pipeline Section */}
      <section id="pipeline" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Automated deployment pipeline with health checks, testing, and
              zero-downtime promotion
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Left side - Process Steps */}
            <div className="space-y-6">
              {[
                {
                  step: 1,
                  title: "Build & Test",
                  desc: "GitHub Actions automatically builds, tests, and validates your application with cached dependencies",
                },
                {
                  step: 2,
                  title: "Package & Deploy",
                  desc: "Create application version, package artifacts, and deploy to idle (green) environment",
                },
                {
                  step: 3,
                  title: "Health Checks",
                  desc: "Automated health and smoke tests verify the deployment is healthy and functional",
                },
                {
                  step: 4,
                  title: "Traffic Swap",
                  desc: "CNAME swap redirects traffic to green, promoting it to production with zero downtime",
                },
              ].map((item) => (
                <div key={item.step} className="flex gap-4 animate-slide-up">
                  <div className="flex-shrink-0">
                    <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 border border-primary/20">
                      <span className="text-primary font-bold">
                        {item.step}
                      </span>
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold mb-1">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Right side - Visual */}
            <div className="glass-effect rounded-xl p-8 flex flex-col justify-center">
              <div className="space-y-4">
                <div className="bg-gradient-to-r from-primary/20 to-primary/5 rounded-lg p-4 border border-primary/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Check className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium">Tests Passed</span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Coverage: 92% | Build: 3m 42s
                  </div>
                </div>

                <div className="bg-gradient-to-r from-secondary/20 to-secondary/5 rounded-lg p-4 border border-secondary/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Check className="w-4 h-4 text-secondary" />
                    <span className="text-sm font-medium">
                      Health Checks Passed
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    /health: 200 OK | API: Responsive
                  </div>
                </div>

                <div className="bg-gradient-to-r from-accent/20 to-accent/5 rounded-lg p-4 border border-accent/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Check className="w-4 h-4 text-accent" />
                    <span className="text-sm font-medium">Promotion Ready</span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Green environment healthy | Ready to swap
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Key Features</h2>
            <p className="text-lg text-muted-foreground">
              Everything you need for production-ready deployments
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Zap,
                title: "Zero-Downtime Deployments",
                desc: "Traffic switching with CNAME swap ensures uninterrupted service during deployments",
              },
              {
                icon: Shield,
                title: "Security & Secrets Management",
                desc: "Least-privilege IAM, GitHub Secrets integration, and secure environment variables",
              },
              {
                icon: BarChart3,
                title: "Observability & Monitoring",
                desc: "Real-time metrics, structured logs, and CloudWatch alarms for deployment safety",
              },
              {
                icon: Layers,
                title: "Dual Environments",
                desc: "Two synchronized EB environments with matching config, capacity, and auto-scaling",
              },
              {
                icon: Check,
                title: "Automated Testing",
                desc: "Build, unit tests, E2E smoke tests, and health checks before promotion",
              },
              {
                icon: ArrowRight,
                title: "Instant Rollback",
                desc: "One-click traffic swap back to previous version for immediate issue recovery",
              },
            ].map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <div
                  key={idx}
                  className="card-hover rounded-xl border border-border p-6 bg-card"
                >
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-bold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {feature.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Why Blue/Green?</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {[
              {
                title: "Reliability",
                points: [
                  "Instant rollback if issues detected",
                  "Health checks before traffic swap",
                  "No downtime during deployments",
                  "Database-compatible migrations",
                ],
              },
              {
                title: "Visibility",
                points: [
                  "Version metadata on each deployment",
                  "PR check status integration",
                  "Coverage reports in checks",
                  "Deployment notes and commit info",
                ],
              },
              {
                title: "Safety",
                points: [
                  "Automated smoke tests pre-swap",
                  "Gradual traffic validation window",
                  "Auto-abort on alarm threshold breach",
                  "Least-privilege IAM permissions",
                ],
              },
              {
                title: "Scalability",
                points: [
                  "Auto-scaling preserved across envs",
                  "Rolling instance updates",
                  "Configuration synchronization",
                  "Seamless capacity management",
                ],
              },
            ].map((benefit, idx) => (
              <div key={idx} className="glass-effect rounded-xl p-6">
                <h3 className="text-lg font-bold mb-4">{benefit.title}</h3>
                <ul className="space-y-3">
                  {benefit.points.map((point, pidx) => (
                    <li key={pidx} className="flex gap-3">
                      <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <span className="text-sm">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-primary/5 via-secondary/5 to-accent/5">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to Deploy?</h2>
          <p className="text-lg text-muted-foreground mb-8">
            Explore the dashboard to see the pipeline in action and set up your
            first deployment.
          </p>
          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 transition-all hover:shadow-lg"
          >
            View Dashboard <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center">
                  <Layers className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold gradient-text">BlueGreen</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Production-ready CI/CD pipeline for AWS Elastic Beanstalk.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <a
                    href="#features"
                    className="hover:text-foreground transition"
                  >
                    Features
                  </a>
                </li>
                <li>
                  <a
                    href="#pipeline"
                    className="hover:text-foreground transition"
                  >
                    Pipeline
                  </a>
                </li>
                <li>
                  <a
                    href="/dashboard"
                    className="hover:text-foreground transition"
                  >
                    Dashboard
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Resources</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <a href="#" className="hover:text-foreground transition">
                    Documentation
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition">
                    API Reference
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition">
                    GitHub
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <a href="#" className="hover:text-foreground transition">
                    Privacy
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition">
                    Terms
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition">
                    Security
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border pt-8 flex flex-col md:flex-row items-center justify-between">
            <p className="text-sm text-muted-foreground">
              © 2024 BlueGreen. All rights reserved.
            </p>
            <div className="flex gap-6 mt-4 md:mt-0">
              <a
                href="#"
                className="text-muted-foreground hover:text-foreground transition"
              >
                Twitter
              </a>
              <a
                href="#"
                className="text-muted-foreground hover:text-foreground transition"
              >
                GitHub
              </a>
              <a
                href="#"
                className="text-muted-foreground hover:text-foreground transition"
              >
                LinkedIn
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
