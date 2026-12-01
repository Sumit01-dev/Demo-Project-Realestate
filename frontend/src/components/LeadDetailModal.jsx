import { useState } from "react";
import { Calendar, Mail, Phone, Plus, X } from "lucide-react";
import api, { getErrorMessage } from "../api/client";
import { useToast } from "../context/ToastContext";
import {
  formatDate,
  LEAD_STATUS_STYLES,
  labelize,
} from "../utils/formatters";

export default function LeadDetailModal({
  lead,
  agents = [],
  isAdmin = false,
  onClose,
  onUpdated,
}) {
  const { showToast } = useToast();
  const [statusVal, setStatusVal] = useState(lead.status);
  const [priority, setPriority] = useState(lead.priority);
  const [notes, setNotes] = useState(lead.notes || "");
  const [nextFollowUp, setNextFollowUp] = useState(lead.next_follow_up_date || "");
  const [assignedAgentId, setAssignedAgentId] = useState(lead.assigned_agent || "");
  const [saving, setSaving] = useState(false);

  const [fuDate, setFuDate] = useState("");
  const [fuNotes, setFuNotes] = useState("");
  const [fuAdding, setFuAdding] = useState(false);

  const handleSaveLead = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.patch(`/leads/${lead.id}/`, {
        status: statusVal,
        priority,
        notes,
        next_follow_up_date: nextFollowUp || null,
      });

      let latest = res.data;
      if (isAdmin && assignedAgentId && Number(assignedAgentId) !== lead.assigned_agent) {
        const assignRes = await api.post(`/leads/${lead.id}/assign/`, {
          agent_id: Number(assignedAgentId),
        });
        latest = assignRes.data;
      }

      showToast("Lead updated successfully.", "success");
      onUpdated(latest);
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  };

  const handleAddFollowUp = async (e) => {
    e.preventDefault();
    if (!fuDate || !fuNotes.trim()) return;
    setFuAdding(true);
    try {
      await api.post(`/leads/${lead.id}/followups/`, {
        follow_up_date: fuDate,
        notes: fuNotes,
        status: "SCHEDULED",
      });
      const refreshed = await api.get(`/leads/${lead.id}/`);
      showToast("Follow-up scheduled.", "success");
      setFuDate("");
      setFuNotes("");
      onUpdated(refreshed.data);
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    } finally {
      setFuAdding(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-soft max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white px-6 py-4 border-b border-slate-100 flex items-center justify-between z-10">
          <div>
            <span className="text-xs font-bold text-teal-600 uppercase">
              Lead #{lead.id} • {lead.lead_source}
            </span>
            <h3 className="text-lg font-bold text-navy-900">{lead.customer_name}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-100 text-slate-500"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Customer & Property Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl bg-slate-50 p-4 border border-slate-200/70 text-sm">
            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase text-slate-400">Customer Contact</p>
              <p className="flex items-center gap-2 text-slate-700 font-medium">
                <Phone className="h-4 w-4 text-teal-600" />
                {lead.customer_phone}
              </p>
              <p className="flex items-center gap-2 text-slate-700">
                <Mail className="h-4 w-4 text-teal-600" />
                {lead.customer_email}
              </p>
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase text-slate-400">Interested Property</p>
              <p className="font-bold text-navy-900">{lead.property_title}</p>
              {lead.property_city && (
                <p className="text-xs text-slate-500">
                  {lead.property_sector}, {lead.property_city}
                </p>
              )}
            </div>
            <div className="sm:col-span-2 pt-2 border-t border-slate-200/70">
              <p className="text-xs font-bold uppercase text-slate-400 mb-1">Enquiry Message</p>
              <p className="text-xs text-slate-700 leading-relaxed">
                {lead.enquiry_message || "No message attached."}
              </p>
            </div>
          </div>

          {/* Update Lead Status / Agent / Notes */}
          <form onSubmit={handleSaveLead} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Lead Status
                </label>
                <select
                  value={statusVal}
                  onChange={(e) => setStatusVal(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                >
                  {["NEW", "CONTACTED", "INTERESTED", "CONVERTED", "LOST"].map((s) => (
                    <option key={s} value={s}>
                      {labelize(s)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Priority
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                >
                  {["LOW", "MEDIUM", "HIGH"].map((p) => (
                    <option key={p} value={p}>
                      {labelize(p)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Next Follow-Up Date
                </label>
                <input
                  type="date"
                  value={nextFollowUp}
                  onChange={(e) => setNextFollowUp(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            {isAdmin && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Assigned Sales Agent
                </label>
                <select
                  value={assignedAgentId}
                  onChange={(e) => setAssignedAgentId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                >
                  <option value="">Unassigned</option>
                  {agents.map((ag) => (
                    <option key={ag.id} value={ag.id}>
                      {ag.name} ({ag.email})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Customer Notes
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Record budget feedback, preferred site visit date, loan status..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-xl bg-navy-800 hover:bg-navy-900 text-white text-xs font-semibold disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Lead Updates"}
              </button>
            </div>
          </form>

          {/* Follow-up History & Add New */}
          <div className="pt-4 border-t border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-navy-900 flex items-center gap-2">
                <Calendar className="h-4 w-4 text-teal-600" />
                <span>Follow-Up History</span>
              </h4>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                  LEAD_STATUS_STYLES[lead.status] || ""
                }`}
              >
                {labelize(lead.status)}
              </span>
            </div>

            <form onSubmit={handleAddFollowUp} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <input
                required
                type="date"
                value={fuDate}
                onChange={(e) => setFuDate(e.target.value)}
                className="sm:col-span-4 rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <input
                required
                type="text"
                placeholder="Follow-up note (e.g. Call before 4 PM site visit)"
                value={fuNotes}
                onChange={(e) => setFuNotes(e.target.value)}
                className="sm:col-span-6 rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                disabled={fuAdding}
                className="sm:col-span-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold py-2 flex items-center justify-center gap-1"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </button>
            </form>

            <div className="space-y-2 max-h-48 overflow-y-auto">
              {(lead.followups || []).length === 0 ? (
                <p className="text-xs text-slate-400">No follow-ups recorded yet.</p>
              ) : (
                lead.followups.map((fu) => (
                  <div
                    key={fu.id}
                    className="rounded-xl bg-slate-50 border border-slate-200/70 px-3.5 py-2.5 text-xs flex items-start justify-between gap-3"
                  >
                    <div>
                      <p className="font-semibold text-navy-900">
                        {formatDate(fu.follow_up_date)} • {fu.agent_name || "Advisor"}
                      </p>
                      <p className="text-slate-600 mt-0.5">{fu.notes}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] font-semibold text-slate-600">
                      {labelize(fu.status)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
