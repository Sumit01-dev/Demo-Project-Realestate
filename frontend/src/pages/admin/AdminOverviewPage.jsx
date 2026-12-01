import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  Building2,
  CheckCircle2,
  MessageSquare,
  Sparkles,
  TrendingUp,
  UserCheck,
  XCircle,
} from "lucide-react";
import api, { getErrorMessage } from "../../api/client";
import { DashboardSkeleton, ErrorState } from "../../components/Skeletons";
import { formatDate, LEAD_STATUS_STYLES, labelize } from "../../utils/formatters";

const PIE_COLORS = ["#0284C7", "#D97706", "#4F46E5", "#0D9488", "#E11D48"];

export default function AdminOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/admin/dashboard/");
      setData(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <DashboardSkeleton />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const k = data?.kpis || {};
  const kpiCards = [
    {
      label: "Total Properties",
      value: k.total_properties ?? 0,
      sub: `${k.active_properties ?? 0} active`,
      icon: Building2,
      tone: "bg-navy-50 text-navy-800",
    },
    {
      label: "Total Enquiries",
      value: k.total_enquiries ?? 0,
      sub: `${k.new_leads ?? 0} new leads`,
      icon: MessageSquare,
      tone: "bg-sky-50 text-sky-700",
    },
    {
      label: "Converted Leads",
      value: k.converted_leads ?? 0,
      sub: `${k.conversion_rate ?? 0}% conversion`,
      icon: CheckCircle2,
      tone: "bg-teal-50 text-teal-700",
    },
    {
      label: "Active Agents",
      value: k.total_agents ?? 0,
      sub: `${k.lost_leads ?? 0} lost leads`,
      icon: UserCheck,
      tone: "bg-indigo-50 text-indigo-700",
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="rounded-2xl bg-white border border-slate-200 p-5 shadow-card flex items-start justify-between"
            >
              <div>
                <p className="text-xs font-semibold text-slate-500">{c.label}</p>
                <p className="text-3xl font-extrabold text-navy-900 mt-1">
                  {c.value}
                </p>
                <p className="text-xs text-teal-600 font-semibold mt-1">{c.sub}</p>
              </div>
              <div className={`h-11 w-11 rounded-2xl flex items-center justify-center ${c.tone}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Mini Pipeline Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl bg-white border border-slate-200 px-4 py-3 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-sky-600" /> New Leads
          </span>
          <span className="font-bold text-navy-900">{k.new_leads ?? 0}</span>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 px-4 py-3 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
            <TrendingUp className="h-3.5 w-3.5 text-indigo-600" /> Interested
          </span>
          <span className="font-bold text-navy-900">{k.interested_leads ?? 0}</span>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 px-4 py-3 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" /> Sold / Rented
          </span>
          <span className="font-bold text-navy-900">{k.sold_rented_properties ?? 0}</span>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 px-4 py-3 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
            <XCircle className="h-3.5 w-3.5 text-rose-500" /> Lost Leads
          </span>
          <span className="font-bold text-navy-900">{k.lost_leads ?? 0}</span>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-navy-900">
                Monthly Enquiries & Conversions
              </h2>
              <p className="text-xs text-slate-500">6-month lead intake vs closed deals</p>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.monthly_enquiries || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="enquiries" name="Enquiries" fill="#102A43" radius={[6, 6, 0, 0]} />
                <Bar dataKey="converted" name="Converted" fill="#0D9488" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-card">
          <h2 className="text-base font-bold text-navy-900 mb-1">
            Lead Conversion Funnel
          </h2>
          <p className="text-xs text-slate-500 mb-4">Distribution across CRM stages</p>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data?.lead_status_breakdown || []}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={4}
                >
                  {(data?.lead_status_breakdown || []).map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-3 text-xs">
            {(data?.lead_status_breakdown || []).map((item, idx) => (
              <span key={item.name} className="inline-flex items-center gap-1.5 text-slate-600">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                />
                {item.name}: <strong>{item.value}</strong>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Enquiries & Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-navy-900">Recent Enquiries</h2>
            <Link to="/admin/leads" className="text-xs font-semibold text-teal-600 hover:underline">
              Open Lead CRM →
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {(data?.recent_enquiries || []).map((enq) => (
              <div key={enq.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-navy-900 truncate">
                    {enq.name}{" "}
                    <span className="font-normal text-slate-400">({enq.phone})</span>
                  </p>
                  <p className="text-xs text-slate-500 truncate">{enq.property_title}</p>
                </div>
                <span
                  className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                    LEAD_STATUS_STYLES[enq.lead_status] || ""
                  }`}
                >
                  {labelize(enq.lead_status)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-card">
          <h2 className="text-base font-bold text-navy-900 flex items-center gap-2 mb-4">
            <Activity className="h-4 w-4 text-teal-600" />
            <span>Recent Activity</span>
          </h2>
          <div className="space-y-3">
            {(data?.recent_activities || []).map((act) => (
              <div key={act.id} className="text-xs border-l-2 border-teal-500 pl-3 py-0.5">
                <p className="font-semibold text-navy-900">{act.action}</p>
                <p className="text-slate-400 mt-0.5">
                  {act.user_name} • {formatDate(act.timestamp)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
