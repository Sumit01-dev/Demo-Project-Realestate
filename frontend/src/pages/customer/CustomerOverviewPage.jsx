import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, MessageSquare, Search, UserCheck } from "lucide-react";
import api, { getErrorMessage } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

export default function CustomerOverviewPage() {
  const { user, refreshMe } = useAuth();
  const { showToast } = useToast();
  const [counts, setCounts] = useState({ favourites: 0, enquiries: 0 });
  const [profile, setProfile] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([api.get("/favourites/"), api.get("/enquiries/")])
      .then(([favRes, enqRes]) => {
        setCounts({
          favourites: favRes.data.count ?? favRes.data.results?.length ?? 0,
          enquiries: enqRes.data.count ?? enqRes.data.results?.length ?? 0,
        });
      })
      .catch(() => {});
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch("/auth/me/", profile);
      await refreshMe();
      showToast("Profile updated.", "success");
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-navy-900 text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-teal-400">
            Buyer Account
          </span>
          <h2 className="text-2xl font-bold mt-1">Welcome, {user?.name}</h2>
          <p className="text-sm text-slate-300 mt-1">
            Track your shortlisted NCR properties and advisor enquiry responses.
          </p>
        </div>
        <Link
          to="/properties"
          className="inline-flex items-center gap-2 rounded-xl bg-teal-500 hover:bg-teal-600 text-white px-5 py-2.5 text-sm font-semibold transition shrink-0"
        >
          <Search className="h-4 w-4" />
          <span>Explore Properties</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          to="/customer/favourites"
          className="rounded-2xl bg-white border border-slate-200 p-5 shadow-card hover:border-teal-400 transition flex items-center gap-4"
        >
          <div className="h-12 w-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <Heart className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Saved Favourites</p>
            <p className="text-2xl font-extrabold text-navy-900">{counts.favourites}</p>
          </div>
        </Link>

        <Link
          to="/customer/enquiries"
          className="rounded-2xl bg-white border border-slate-200 p-5 shadow-card hover:border-teal-400 transition flex items-center gap-4"
        >
          <div className="h-12 w-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center">
            <MessageSquare className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Submitted Enquiries</p>
            <p className="text-2xl font-extrabold text-navy-900">{counts.enquiries}</p>
          </div>
        </Link>
      </div>

      <form
        onSubmit={handleSaveProfile}
        className="rounded-2xl bg-white border border-slate-200 p-6 shadow-card max-w-xl space-y-4"
      >
        <div className="flex items-center gap-2">
          <UserCheck className="h-5 w-5 text-teal-600" />
          <h3 className="text-base font-bold text-navy-900">Profile Settings</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Full Name
            </label>
            <input
              required
              type="text"
              value={profile.name}
              onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Phone Number
            </label>
            <input
              type="text"
              value={profile.phone}
              onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 rounded-xl bg-navy-800 text-white text-xs font-semibold hover:bg-navy-900 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
