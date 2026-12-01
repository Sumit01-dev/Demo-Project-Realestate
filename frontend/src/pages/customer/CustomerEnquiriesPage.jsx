import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../../api/client";
import { DashboardSkeleton, EmptyState, ErrorState } from "../../components/Skeletons";
import { formatDate, formatINR, LEAD_STATUS_STYLES, labelize } from "../../utils/formatters";

export default function CustomerEnquiriesPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/enquiries/");
      setEnquiries(res.data.results || []);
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

  if (enquiries.length === 0) {
    return (
      <EmptyState
        title="No enquiries submitted yet"
        description="Submit an enquiry on any property details page to connect with an EstatePro advisor."
        action={
          <Link
            to="/properties"
            className="inline-block px-5 py-2.5 rounded-xl bg-navy-800 text-white text-xs font-semibold"
          >
            Find Properties
          </Link>
        }
      />
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100">
        <h2 className="text-base font-bold text-navy-900">My Enquiry History</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-6 py-3">Property</th>
              <th className="px-6 py-3">Message</th>
              <th className="px-6 py-3">Lead Progress</th>
              <th className="px-6 py-3">Submitted</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {enquiries.map((enq) => (
              <tr key={enq.id} className="hover:bg-slate-50/70">
                <td className="px-6 py-4">
                  {enq.property ? (
                    <Link
                      to={`/properties/${enq.property}`}
                      className="font-semibold text-navy-900 hover:text-teal-600"
                    >
                      {enq.property_title}
                    </Link>
                  ) : (
                    <span className="font-semibold text-navy-900">
                      {enq.property_title}
                    </span>
                  )}
                  {enq.property_price && (
                    <p className="text-xs text-slate-500">
                      {enq.property_sector}, {enq.property_city} •{" "}
                      {formatINR(enq.property_price)}
                    </p>
                  )}
                </td>
                <td className="px-6 py-4 text-slate-600 max-w-xs truncate">
                  {enq.message}
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold border ${
                      LEAD_STATUS_STYLES[enq.lead_status] ||
                      "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {labelize(enq.lead_status)}
                  </span>
                </td>
                <td className="px-6 py-4 text-xs text-slate-500">
                  {formatDate(enq.created_at)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
