import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import {
  Building2,
  ClipboardList,
  Heart,
  LayoutDashboard,
  MessageSquare,
  UserCircle,
  Users,
} from "lucide-react";

import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import DashboardLayout from "./layouts/DashboardLayout";
import PublicLayout from "./layouts/PublicLayout";
import ProtectedRoute from "./routes/ProtectedRoute";

// Public Pages
import HomePage from "./pages/public/HomePage";
import PropertiesPage from "./pages/public/PropertiesPage";
import PropertyDetailsPage from "./pages/public/PropertyDetailsPage";
import AboutPage from "./pages/public/AboutPage";
import ContactPage from "./pages/public/ContactPage";
import LoginPage from "./pages/public/LoginPage";
import RegisterPage from "./pages/public/RegisterPage";

// Customer Pages
import CustomerOverviewPage from "./pages/customer/CustomerOverviewPage";
import CustomerFavouritesPage from "./pages/customer/CustomerFavouritesPage";
import CustomerEnquiriesPage from "./pages/customer/CustomerEnquiriesPage";

// Agent Pages
import AgentOverviewPage from "./pages/agent/AgentOverviewPage";
import AgentLeadsPage from "./pages/agent/AgentLeadsPage";

// Admin Pages
import AdminOverviewPage from "./pages/admin/AdminOverviewPage";
import AdminPropertiesPage from "./pages/admin/AdminPropertiesPage";
import AdminLeadsPage from "./pages/admin/AdminLeadsPage";
import AdminUsersPage from "./pages/admin/AdminUsersPage";

const CUSTOMER_NAV = [
  { to: "/customer", label: "Overview", icon: UserCircle, end: true },
  { to: "/customer/favourites", label: "My Favourites", icon: Heart },
  { to: "/customer/enquiries", label: "My Enquiries", icon: MessageSquare },
];

const AGENT_NAV = [
  { to: "/agent", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/agent/leads", label: "Assigned Leads", icon: ClipboardList },
];

const ADMIN_NAV = [
  { to: "/admin", label: "Overview & Analytics", icon: LayoutDashboard, end: true },
  { to: "/admin/properties", label: "Properties", icon: Building2 },
  { to: "/admin/leads", label: "Leads & Enquiries", icon: ClipboardList },
  { to: "/admin/users", label: "Agents & Users", icon: Users },
];

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            {/* Home has its own full-bleed Hero + Overlay Nav */}
            <Route path="/" element={<HomePage />} />

            {/* Standard Public Pages */}
            <Route element={<PublicLayout />}>
              <Route path="/properties" element={<PropertiesPage />} />
              <Route path="/properties/:id" element={<PropertyDetailsPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/login" element={<LoginPage portalRole="CUSTOMER" />} />
              <Route path="/agent/login" element={<LoginPage portalRole="AGENT" />} />
              <Route path="/admin/login" element={<LoginPage portalRole="ADMIN" />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            {/* Customer Portal */}
            <Route
              path="/customer"
              element={
                <ProtectedRoute allowedRoles={["CUSTOMER", "ADMIN", "AGENT"]} redirectTo="/login">
                  <DashboardLayout title="Customer Account" navLinks={CUSTOMER_NAV} />
                </ProtectedRoute>
              }
            >
              <Route index element={<CustomerOverviewPage />} />
              <Route path="favourites" element={<CustomerFavouritesPage />} />
              <Route path="enquiries" element={<CustomerEnquiriesPage />} />
            </Route>

            {/* Agent Portal */}
            <Route
              path="/agent"
              element={
                <ProtectedRoute allowedRoles={["AGENT", "ADMIN"]} redirectTo="/agent/login">
                  <DashboardLayout title="Agent CRM Portal" navLinks={AGENT_NAV} />
                </ProtectedRoute>
              }
            >
              <Route index element={<AgentOverviewPage />} />
              <Route path="leads" element={<AgentLeadsPage />} />
            </Route>

            {/* Admin CRM Dashboard */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={["ADMIN"]} redirectTo="/admin/login">
                  <DashboardLayout title="Admin CRM & Analytics" navLinks={ADMIN_NAV} />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminOverviewPage />} />
              <Route path="properties" element={<AdminPropertiesPage />} />
              <Route path="leads" element={<AdminLeadsPage />} />
              <Route path="users" element={<AdminUsersPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
