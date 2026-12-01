import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarClock, CheckCircle2, Sparkles, Users } from "lucide-react";
import api, { getErrorMessage } from "../../api/client";
import { DashboardSkeleton, ErrorState } from "../../components/Skeletons";
import { formatDate, LEAD_STATUS_STYLES, labelize } from "../../utils/formatters";

export default function AgentOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/agent/dashboard/");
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

  const kpis = data?.kpis || {};
  const cards = [
    {
      label: "Assigned Leads",
      value: kpis.assigned_leads ?? 0,
      icon: Users,
      accent: "bg-navy-50 text-navy-800",
    },
    {
      label: "New Leads",
      value: kpis.new_leads ?? 0,
      icon: Sparkles,
      accent: "bg-sky-50 text-sky-700",
    },
    {
      label: "Pending Follow-Ups",
      value: kpis.pending_followups ?? 0,
      icon: CalendarClock,
      accent: "bg-amber-50 text-amber-700",
    },
    {
      label: "Converted Deals",
      value: kpis.converted_leads ?? 0,
      icon: CheckCircle2,
      accent: "bg-teal-50 text-teal-700",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="rounded-2xl bg-white border border-slate-200 p-5 shadow-card flex items-center justify-between"
            >
              <div>
                <p className="text-xs font-semibold text-slate-500">{c.label}</p>
                <p className="text-3xl font-extrabold text-navy-900 mt-1">
                  {c.value}
                </p>
              </div>
              <div className={`h-11 w-11 rounded-2xl flex items-center justify-center ${c.accent}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-navy-900">Recent Assigned Leads</h2>
            <Link
              to="/agent/leads"
              className="text-xs font-semibold text-teal-600 hover:underline"
            >
              Manage All Leads →
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {(data?.recent_leads || []).map((lead) => (
              <div key={lead.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-navy-900 truncate">
                    {lead.customer_name}
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    {lead.property_title} • {lead.customer_phone}
                  </p>
                </div>
                <span
                  className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                    LEAD_STATUS_STYLES[lead.status] || ""
                  }`}
                >
                  {labelize(lead.status)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-card space-y-4">
          <h2 className="text-base font-bold text-navy-900">Upcoming Follow-Ups</h2>
          {(data?.upcoming_followups || []).length === 0 ? (
            <p className="text-xs text-slate-500">No upcoming scheduled follow-ups.</p>
          ) : (
            <div className="space-y-3">
              {data.upcoming_followups.map((fu) => (
                <div
                  key={fu.id}
                  className="rounded-xl bg-slate-50 border border-slate-200/70 p-3.5 text-xs"
                >
                  <p className="font-bold text-navy-900">
                    {formatDate(fu.follow_up_date)} • Lead #{fu.lead}
                  </p>
                  <p className="text-slate-600 mt-1">{fu.notes}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
