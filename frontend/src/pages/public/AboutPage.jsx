import { useEffect, useState } from "react";
import { Award, Building2, CheckCircle2, MapPin, Users } from "lucide-react";
import api from "../../api/client";

export default function AboutPage() {
  const [agents, setAgents] = useState([]);

  useEffect(() => {
    api
      .get("/public/agents/")
      .then((res) => setAgents(res.data || []))
      .catch(() => setAgents([]));
  }, []);

  return (
    <div className="bg-white">
      <section className="bg-navy-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-teal-400">
              About EstatePro
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight">
              Transforming Real Estate Brokerage & Advisory Across Faridabad & Delhi NCR
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              EstatePro combines a transparent buyer showcase with a full-stack
              lead & inventory CRM. Built for modern property dealers, builders,
              and advisory teams who want zero missed follow-ups and a premium
              digital storefront.
            </p>
          </div>
          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            <div className="rounded-2xl bg-white/10 p-5 border border-white/10">
              <Building2 className="h-6 w-6 text-teal-400 mb-2" />
              <p className="text-2xl font-extrabold">250+</p>
              <p className="text-xs text-slate-300">Verified NCR Listings</p>
            </div>
            <div className="rounded-2xl bg-white/10 p-5 border border-white/10">
              <Users className="h-6 w-6 text-teal-400 mb-2" />
              <p className="text-2xl font-extrabold">1,400+</p>
              <p className="text-xs text-slate-300">Active Buyer Enquiries</p>
            </div>
            <div className="rounded-2xl bg-white/10 p-5 border border-white/10">
              <Award className="h-6 w-6 text-teal-400 mb-2" />
              <p className="text-2xl font-extrabold">12+ Yrs</p>
              <p className="text-xs text-slate-300">Faridabad & NCR Focus</p>
            </div>
            <div className="rounded-2xl bg-white/10 p-5 border border-white/10">
              <CheckCircle2 className="h-6 w-6 text-teal-400 mb-2" />
              <p className="text-2xl font-extrabold">100%</p>
              <p className="text-xs text-slate-300">Tracked Follow-Ups</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="max-w-2xl mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-teal-600">
              Advisory Team
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-navy-900 mt-1">
              Meet Our NCR Property Specialists
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {agents.map((ag) => (
              <div
                key={ag.id}
                className="rounded-3xl border border-slate-200 p-6 shadow-card bg-white flex flex-col gap-4"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={
                      ag.avatar_url ||
                      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80"
                    }
                    alt={ag.name}
                    className="h-16 w-16 rounded-2xl object-cover"
                  />
                  <div>
                    <h3 className="text-base font-bold text-navy-900">{ag.name}</h3>
                    <p className="text-xs font-semibold text-teal-600">
                      {ag.agent_profile?.designation || "Property Advisor"}
                    </p>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {ag.agent_profile?.city || "Faridabad"} •{" "}
                      {ag.agent_profile?.experience_years || 4}+ yrs exp
                    </p>
                  </div>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {ag.agent_profile?.bio ||
                    "Dedicated specialist helping families and commercial buyers across Faridabad and Delhi NCR."}
                </p>
                <div className="pt-3 border-t border-slate-100 text-xs text-slate-500">
                  <strong>Specialization:</strong>{" "}
                  {ag.agent_profile?.specialization || "Residential & Commercial"}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
