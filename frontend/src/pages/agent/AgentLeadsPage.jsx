import { useCallback, useEffect, useState } from "react";
import { Search } from "lucide-react";
import api, { getErrorMessage } from "../../api/client";
import LeadDetailModal from "../../components/LeadDetailModal";
import { DashboardSkeleton, EmptyState, ErrorState } from "../../components/Skeletons";
import {
  formatDate,
  LEAD_STATUS_STYLES,
  PRIORITY_STYLES,
  labelize,
} from "../../utils/formatters";

export default function AgentLeadsPage() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [selectedLead, setSelectedLead] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (search) params.search = search;
      const res = await api.get("/leads/", { params });
      setLeads(res.data.results || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpdated = (updated) => {
    setLeads((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
    setSelectedLead(updated);
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-card flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search customer name, phone, property..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-white"
        >
          <option value="">All Statuses</option>
          {["NEW", "CONTACTED", "INTERESTED", "CONVERTED", "LOST"].map((s) => (
            <option key={s} value={s}>
              {labelize(s)}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <DashboardSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : leads.length === 0 ? (
        <EmptyState
          title="No assigned leads match your filters"
          description="Leads assigned to you by the Admin will appear here."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Property</th>
                  <th className="px-5 py-3">Priority</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Next Follow-Up</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <p className="font-bold text-navy-900">{lead.customer_name}</p>
                      <p className="text-xs text-slate-500">{lead.customer_phone}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-800">{lead.property_title}</p>
                      <p className="text-xs text-slate-400">{lead.property_sector}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                          PRIORITY_STYLES[lead.priority] || ""
                        }`}
                      >
                        {labelize(lead.priority)}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                          LEAD_STATUS_STYLES[lead.status] || ""
                        }`}
                      >
                        {labelize(lead.status)}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600">
                      {formatDate(lead.next_follow_up_date)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => setSelectedLead(lead)}
                        className="px-3.5 py-1.5 rounded-xl bg-navy-800 hover:bg-navy-900 text-white text-xs font-semibold"
                      >
                        Update / Follow-Up
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedLead && (
        <LeadDetailModal
          lead={selectedLead}
          onClose={() => setSelectedLead(null)}
          onUpdated={handleUpdated}
        />
      )}
    </div>
  );
}
