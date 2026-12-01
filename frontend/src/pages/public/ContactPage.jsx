import { useState } from "react";
import { Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import api, { getErrorMessage } from "../../api/client";
import { useToast } from "../../context/ToastContext";

export default function ContactPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post("/enquiries/", {
        ...form,
        property: null,
        source: "WEBSITE",
      });
      showToast("Message received! Our advisory team will contact you shortly.", "success");
      setForm({ name: "", email: "", phone: "", message: "" });
    } catch (err) {
      showToast(getErrorMessage(err, "Could not submit message."), "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50/70 py-14 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="max-w-2xl mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-teal-600">
            Contact & Agency Demo
          </span>
          <h1 className="text-3xl font-extrabold text-navy-900 mt-1">
            Speak With Our Faridabad & NCR Desk
          </h1>
          <p className="text-sm text-slate-600 mt-2">
            Looking to buy, rent, or set up EstatePro for your real estate
            agency? Send us an enquiry and it routes directly into our live
            Admin & Agent CRM.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-card space-y-5">
              <div className="flex items-start gap-3.5">
                <div className="h-10 w-10 rounded-xl bg-navy-50 text-navy-800 flex items-center justify-center shrink-0">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-navy-900">Head Office</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    SCO 42, Sector 15 Market, Faridabad, Haryana 121007
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <div className="h-10 w-10 rounded-xl bg-navy-50 text-navy-800 flex items-center justify-center shrink-0">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-navy-900">Advisory Helpline</h3>
                  <p className="text-xs text-slate-500 mt-0.5">+91 98110 04500 (Mon–Sun, 9 AM – 8 PM)</p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <div className="h-10 w-10 rounded-xl bg-navy-50 text-navy-800 flex items-center justify-center shrink-0">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-navy-900">Email</h3>
                  <p className="text-xs text-slate-500 mt-0.5">hello@estatepro.in</p>
                </div>
              </div>

              <a
                href="https://wa.me/919811004500?text=Hi%20EstatePro%2C%20I%20would%20like%20to%20book%20a%20platform%20demo."
                target="_blank"
                rel="noreferrer"
                className="w-full rounded-xl bg-teal-600 hover:bg-teal-700 text-white py-2.5 text-sm font-semibold flex items-center justify-center gap-2 transition"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Message on WhatsApp</span>
              </a>
            </div>

            <div className="rounded-3xl overflow-hidden border border-slate-200 bg-white shadow-card">
              <iframe
                title="Faridabad Sector 15 Map"
                src="https://maps.google.com/maps?q=Sector%2015%20Faridabad&t=&z=13&ie=UTF8&iwloc=&output=embed"
                className="w-full h-56 border-0"
                loading="lazy"
              />
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-card space-y-5"
            >
              <h2 className="text-xl font-bold text-navy-900">Send an Enquiry</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Full Name
                  </label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Your name"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Phone Number
                  </label>
                  <input
                    required
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                    placeholder="+91 98110 XXXXX"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Address
                </label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  How can we help?
                </label>
                <textarea
                  required
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                  placeholder="Tell us your preferred sector, budget, or agency demo requirements..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-8 rounded-xl bg-navy-800 hover:bg-navy-900 disabled:opacity-60 text-white py-3 text-sm font-semibold flex items-center justify-center gap-2 transition"
              >
                <Send className="h-4 w-4" />
                <span>{submitting ? "Sending..." : "Submit Enquiry"}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
