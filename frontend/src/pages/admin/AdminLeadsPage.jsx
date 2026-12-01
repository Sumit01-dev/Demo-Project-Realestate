import { useCallback, useEffect, useState } from "react";
import { Download, Search } from "lucide-react";
import api, { getErrorMessage } from "../../api/client";
import LeadDetailModal from "../../components/LeadDetailModal";
import { DashboardSkeleton, EmptyState, ErrorState } from "../../components/Skeletons";
import { useToast } from "../../context/ToastContext";
import {
  formatDate,
  LEAD_STATUS_STYLES,
  PRIORITY_STYLES,
  labelize,
} from "../../utils/formatters";

export default function AdminLeadsPage() {
  const { showToast } = useToast();
  const [leads, setLeads] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedLead, setSelectedLead] = useState(null);

  const [filters, setFilters] = useState({
    search: "",
    status: "",
    assigned_agent: "",
    date_from: "",
    date_to: "",
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = { page_size: 50 };
      Object.entries(filters).forEach(([k, v]) => {
        if (v) params[k] = v;
      });
      const [leadRes, agentRes] = await Promise.all([
        api.get("/leads/", { params }),
        api.get("/admin/agents/"),
      ]);
      setLeads(leadRes.data.results || []);
      setAgents(agentRes.data || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAssignAgent = async (leadId, agentId) => {
    if (!agentId) return;
    try {
      const res = await api.post(`/leads/${leadId}/assign/`, {
        agent_id: Number(agentId),
      });
      setLeads((prev) => prev.map((l) => (l.id === leadId ? res.data : l)));
      showToast("Lead assigned to agent.", "success");
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    }
  };

  const handleExportCSV = async () => {
    try {
      const res = await api.get("/leads/export/", {
        params: filters.status ? { status: filters.status } : {},
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = "estatepro-leads.csv";
      a.click();
      window.URL.revokeObjectURL(url);
      showToast("Exported leads to CSV.", "success");
    } catch (err) {
      showToast(getErrorMessage(err, "Export failed."), "error");
    }
  };

  const handleUpdated = (updated) => {
    setLeads((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
    setSelectedLead(updated);
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-card space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search lead by name, phone, property..."
              value={filters.search}
              onChange={(e) =>
                setFilters((p) => ({ ...p, search: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2 text-sm"
            />
          </div>

          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 rounded-xl bg-navy-800 hover:bg-navy-900 text-white px-4 py-2 text-xs font-semibold transition"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <select
            value={filters.status}
            onChange={(e) => setFilters((p) => ({ ...p, status: e.target.value }))}
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs bg-white"
          >
            <option value="">All Statuses</option>
            {["NEW", "CONTACTED", "INTERESTED", "CONVERTED", "LOST"].map((s) => (
              <option key={s} value={s}>
                {labelize(s)}
              </option>
            ))}
          </select>

          <select
            value={filters.assigned_agent}
            onChange={(e) =>
              setFilters((p) => ({ ...p, assigned_agent: e.target.value }))
            }
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs bg-white"
          >
            <option value="">All Agents</option>
            <option value="unassigned">Unassigned Only</option>
            {agents.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={filters.date_from}
            onChange={(e) =>
              setFilters((p) => ({ ...p, date_from: e.target.value }))
            }
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            title="From Date"
          />

          <input
            type="date"
            value={filters.date_to}
            onChange={(e) =>
              setFilters((p) => ({ ...p, date_to: e.target.value }))
            }
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            title="To Date"
          />
        </div>
      </div>

      {loading ? (
        <DashboardSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : leads.length === 0 ? (
        <EmptyState title="No leads match your filters" />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Property</th>
                  <th className="px-5 py-3">Assign Agent</th>
                  <th className="px-5 py-3">Priority</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Follow-Up</th>
                  <th className="px-5 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-navy-900">{lead.customer_name}</p>
                      <p className="text-xs text-slate-500">{lead.customer_phone}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-800">{lead.property_title}</p>
                      <p className="text-xs text-slate-400">
                        {lead.lead_source} • {formatDate(lead.created_at)}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <select
                        value={lead.assigned_agent || ""}
                        onChange={(e) => handleAssignAgent(lead.id, e.target.value)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs bg-white font-medium"
                      >
                        <option value="">Unassigned</option>
                        {agents.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                          PRIORITY_STYLES[lead.priority] || ""
                        }`}
                      >
                        {labelize(lead.priority)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                          LEAD_STATUS_STYLES[lead.status] || ""
                        }`}
                      >
                        {labelize(lead.status)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      {formatDate(lead.next_follow_up_date)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => setSelectedLead(lead)}
                        className="px-3.5 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold"
                      >
                        Manage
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
          agents={agents}
          isAdmin
          onClose={() => setSelectedLead(null)}
          onUpdated={handleUpdated}
        />
      )}
    </div>
  );
}
