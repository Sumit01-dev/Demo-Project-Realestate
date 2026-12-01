import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Briefcase, Building2, LogIn, ShieldCheck, Sparkles } from "lucide-react";
import { getErrorMessage } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

const PORTAL_CONFIG = {
  CUSTOMER: {
    title: "Buyer & Customer Sign In",
    subtitle: "Access your saved favourite homes and track property enquiries",
    badge: "Customer Portal",
    icon: Building2,
    iconBg: "bg-teal-600",
    redirectTo: "/customer",
    demo: {
      email: "amit.customer@estatepro.in",
      pass: "DemoUser@123",
      label: "Fill Demo Buyer Credentials",
    },
  },
  AGENT: {
    title: "Sales Agent Portal",
    subtitle: "View assigned leads, update follow-ups, and track client visits",
    badge: "Agent CRM",
    icon: Briefcase,
    iconBg: "bg-navy-800",
    redirectTo: "/agent",
    demo: {
      email: "rahul.agent@estatepro.in",
      pass: "DemoAgent@123",
      label: "Fill Demo Agent Credentials",
    },
  },
  ADMIN: {
    title: "Admin Business CRM",
    subtitle: "Manage inventory, assign leads, and monitor agency analytics",
    badge: "Admin Access",
    icon: ShieldCheck,
    iconBg: "bg-navy-900",
    redirectTo: "/admin",
    demo: {
      email: "admin@estatepro.in",
      pass: "DemoAdmin@123",
      label: "Fill Demo Admin Credentials",
    },
  },
};

export default function LoginPage({ portalRole = "CUSTOMER" }) {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const config = PORTAL_CONFIG[portalRole] || PORTAL_CONFIG.CUSTOMER;
  const PortalIcon = config.icon;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setEmail("");
    setPassword("");
  }, [portalRole]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await login(email, password, portalRole);
      showToast(`Welcome back, ${user.name}!`, "success");
      navigate(config.redirectTo);
    } catch (err) {
      showToast(getErrorMessage(err, "Invalid credentials."), "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[82vh] bg-slate-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-soft p-7 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div
            className={`mx-auto h-12 w-12 rounded-2xl ${config.iconBg} text-white flex items-center justify-center`}
          >
            <PortalIcon className="h-6 w-6" />
          </div>
          <span className="inline-block px-3 py-0.5 rounded-full bg-slate-100 text-[11px] font-bold uppercase tracking-wider text-navy-800">
            {config.badge}
          </span>
          <h1 className="text-2xl font-extrabold text-navy-900">
            {config.title}
          </h1>
          <p className="text-xs text-slate-500">{config.subtitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Email Address
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@estatepro.in"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Password
            </label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-navy-800 hover:bg-navy-900 disabled:opacity-60 text-white font-semibold py-3 text-sm transition flex items-center justify-center gap-2"
          >
            <LogIn className="h-4 w-4" />
            <span>{submitting ? "Signing in..." : "Sign In"}</span>
          </button>
        </form>

        {/* Pre-fill only for this specific portal (never auto-logs in) */}
        <button
          type="button"
          onClick={() => {
            setEmail(config.demo.email);
            setPassword(config.demo.pass);
          }}
          className="w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 py-2.5 px-3 text-xs font-semibold text-navy-800 flex items-center justify-center gap-1.5 transition"
        >
          <Sparkles className="h-3.5 w-3.5 text-teal-600" />
          <span>{config.demo.label}</span>
        </button>

        <div className="pt-3 border-t border-slate-100 space-y-2 text-center text-xs text-slate-500">
          {portalRole === "CUSTOMER" && (
            <p>
              New buyer looking for homes?{" "}
              <Link
                to="/register"
                className="font-semibold text-teal-600 hover:underline"
              >
                Create a Customer Account
              </Link>
            </p>
          )}
          <div className="flex items-center justify-center gap-4 pt-1 text-[11px] font-semibold">
            {portalRole !== "CUSTOMER" && (
              <Link to="/login" className="text-slate-600 hover:text-navy-900">
                Customer Login
              </Link>
            )}
            {portalRole !== "AGENT" && (
              <Link to="/agent/login" className="text-slate-600 hover:text-navy-900">
                Agent Portal
              </Link>
            )}
            {portalRole !== "ADMIN" && (
              <Link to="/admin/login" className="text-slate-600 hover:text-navy-900">
                Admin CRM
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
