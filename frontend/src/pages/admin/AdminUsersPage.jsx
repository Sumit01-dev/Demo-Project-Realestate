import { useCallback, useEffect, useState } from "react";
import { UserCheck, UserPlus, X } from "lucide-react";
import api, { getErrorMessage } from "../../api/client";
import { DashboardSkeleton, ErrorState } from "../../components/Skeletons";
import { useToast } from "../../context/ToastContext";
import { formatDate } from "../../utils/formatters";

export default function AdminUsersPage() {
  const { showToast } = useToast();
  const [agents, setAgents] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "AGENT",
    designation: "Senior Property Consultant",
    city: "Faridabad",
    experience_years: 3,
  });
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [agRes, usRes] = await Promise.all([
        api.get("/admin/agents/"),
        api.get("/admin/users/", { params: { page_size: 50 } }),
      ]);
      setAgents(agRes.data || []);
      setUsers(usRes.data.results || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await api.post("/admin/users/", {
        ...form,
        experience_years: Number(form.experience_years || 1),
      });
      showToast(`${form.role} account created!`, "success");
      setModalOpen(false);
      setForm({
        name: "",
        email: "",
        phone: "",
        password: "",
        role: "AGENT",
        designation: "Senior Property Consultant",
        city: "Faridabad",
        experience_years: 3,
      });
      load();
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    } finally {
      setCreating(false);
    }
  };

  const toggleActive = async (userObj) => {
    try {
      await api.patch(`/admin/users/${userObj.id}/`, {
        is_active: !userObj.is_active,
      });
      showToast(
        userObj.is_active ? "User deactivated." : "User activated.",
        "info"
      );
      load();
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    }
  };

  if (loading) return <DashboardSkeleton />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      {/* Agent Performance Cards */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-navy-900">Sales Team Performance</h2>
          <p className="text-xs text-slate-500">
            Active agents, assigned lead load, and conversion stats
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white px-4 py-2.5 text-xs font-semibold transition"
        >
          <UserPlus className="h-4 w-4" />
          <span>Create Agent / User</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {agents.map((ag) => (
          <div
            key={ag.id}
            className="rounded-2xl bg-white border border-slate-200 p-5 shadow-card space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-navy-800 text-white flex items-center justify-center font-bold text-sm">
                  {ag.name.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-bold text-navy-900">{ag.name}</p>
                  <p className="text-xs text-slate-500">
                    {ag.agent_profile?.designation || "Agent"}
                  </p>
                </div>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  ag.is_active
                    ? "bg-teal-50 text-teal-700"
                    : "bg-rose-50 text-rose-700"
                }`}
              >
                {ag.is_active ? "ACTIVE" : "INACTIVE"}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 text-center">
              <div>
                <p className="text-[11px] text-slate-400">Assigned</p>
                <p className="text-base font-extrabold text-navy-900">
                  {ag.assigned_leads_count}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Active</p>
                <p className="text-base font-extrabold text-sky-700">
                  {ag.active_leads_count}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Converted</p>
                <p className="text-base font-extrabold text-teal-600">
                  {ag.converted_leads_count}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* All Platform Users Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
          <UserCheck className="h-4 w-4 text-teal-600" />
          <h3 className="text-base font-bold text-navy-900">All Platform Users</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">User</th>
                <th className="px-5 py-3">Phone</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Joined</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <p className="font-bold text-navy-900">{u.name}</p>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-600">
                    {u.phone || "-"}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-navy-50 text-navy-800">
                      {u.role}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        u.is_active
                          ? "bg-teal-50 text-teal-700"
                          : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {u.is_active ? "Active" : "Deactivated"}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-500">
                    {formatDate(u.created_at)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => toggleActive(u)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold border ${
                        u.is_active
                          ? "border-rose-200 text-rose-600 hover:bg-rose-50"
                          : "border-teal-200 text-teal-700 hover:bg-teal-50"
                      }`}
                    >
                      {u.is_active ? "Deactivate" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create User Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateUser}
            className="bg-white rounded-3xl border border-slate-200 shadow-soft max-w-lg w-full p-6 space-y-4 text-sm"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-bold text-navy-900">Create Team / User Account</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Full Name
                </label>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Role
                </label>
                <select
                  value={form.role}
                  onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 bg-white"
                >
                  <option value="AGENT">Agent</option>
                  <option value="ADMIN">Admin</option>
                  <option value="CUSTOMER">Customer</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Email
                </label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Phone
                </label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Temporary Password (min 8 chars)
                </label>
                <input
                  required
                  minLength={8}
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              {form.role === "AGENT" && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Designation
                    </label>
                    <input
                      type="text"
                      value={form.designation}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, designation: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      City
                    </label>
                    <input
                      type="text"
                      value={form.city}
                      onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                    />
                  </div>
                </>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating}
                className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold disabled:opacity-50"
              >
                {creating ? "Creating..." : "Create Account"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
