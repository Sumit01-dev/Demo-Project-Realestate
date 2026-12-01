import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Building2, Heart, LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Navbar({ overlay = false }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardPath =
    user?.role === "ADMIN"
      ? "/admin"
      : user?.role === "AGENT"
      ? "/agent"
      : "/customer";

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const navItems = [
    { to: "/", label: "Home" },
    { to: "/properties", label: "Properties" },
    { to: "/about", label: "About Us" },
    { to: "/contact", label: "Contact" },
  ];

  return (
    <header
      className={
        overlay
          ? "absolute top-0 inset-x-0 z-30 px-4 sm:px-8 pt-5"
          : "sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-100 px-4 sm:px-8 py-3.5"
      }
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div
            className={`h-10 w-10 rounded-xl flex items-center justify-center shadow-sm ${
              overlay
                ? "bg-teal-500 text-white"
                : "bg-navy-800 text-white"
            }`}
          >
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <span
              className={`text-lg font-bold tracking-tight ${
                overlay ? "text-white" : "text-navy-900"
              }`}
            >
              Estate<span className="text-teal-500">Pro</span>
            </span>
          </div>
        </Link>

        {/* Center pill navigation inspired by Shot 1 & 2 */}
        <nav
          className={`hidden md:flex items-center gap-1 rounded-full p-1.5 ${
            overlay
              ? "glass-pill"
              : "bg-slate-100/80 border border-slate-200/70"
          }`}
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                  isActive
                    ? overlay
                      ? "bg-white text-navy-900 shadow-sm"
                      : "bg-navy-800 text-white shadow-sm"
                    : overlay
                    ? "text-white/90 hover:text-white hover:bg-white/10"
                    : "text-slate-600 hover:text-navy-900 hover:bg-white/70"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-2.5">
          {user ? (
            <>
              {user.role === "CUSTOMER" && (
                <Link
                  to="/customer/favourites"
                  className={`p-2 rounded-full transition ${
                    overlay
                      ? "glass-pill text-white hover:bg-white/25"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                  title="Saved Favourites"
                >
                  <Heart className="h-4 w-4" />
                </Link>
              )}
              <Link
                to={dashboardPath}
                className="inline-flex items-center gap-2 rounded-full bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 text-sm font-semibold shadow-sm transition"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>
                  {user.role === "ADMIN"
                    ? "Admin CRM"
                    : user.role === "AGENT"
                    ? "Agent Portal"
                    : "My Account"}
                </span>
              </Link>
              <button
                onClick={handleLogout}
                className={`p-2 rounded-full transition ${
                  overlay
                    ? "glass-pill text-white hover:bg-white/25"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/register"
                className={`px-4 py-2 rounded-full text-sm font-semibold transition ${
                  overlay
                    ? "glass-pill text-white hover:bg-white/25"
                    : "text-navy-800 hover:bg-slate-100"
                }`}
              >
                Sign Up
              </Link>
              <Link
                to="/login"
                className="px-5 py-2 rounded-full text-sm font-semibold bg-teal-500 hover:bg-teal-600 text-white shadow-sm transition"
              >
                Login
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className={`md:hidden p-2 rounded-xl ${
            overlay
              ? "glass-pill text-white"
              : "bg-slate-100 text-navy-900"
          }`}
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden mt-3 rounded-2xl bg-white shadow-soft border border-slate-200 p-4 space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-4 py-2.5 rounded-xl text-sm font-medium ${
                  isActive
                    ? "bg-navy-800 text-white"
                    : "text-slate-700 hover:bg-slate-100"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
            {user ? (
              <>
                <Link
                  to={dashboardPath}
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center rounded-xl bg-teal-600 text-white py-2.5 text-sm font-semibold"
                >
                  Go to Dashboard ({user.role})
                </Link>
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    handleLogout();
                  }}
                  className="w-full text-center rounded-xl bg-slate-100 text-slate-700 py-2.5 text-sm font-semibold"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="text-center rounded-xl bg-navy-800 text-white py-2.5 text-sm font-semibold"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="text-center rounded-xl border border-slate-200 text-navy-800 py-2.5 text-sm font-semibold"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
