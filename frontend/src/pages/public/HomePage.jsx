import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Building,
  CheckCircle2,
  Home as HomeIcon,
  Landmark,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
} from "lucide-react";
import api, { getErrorMessage } from "../../api/client";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import PropertyCard from "../../components/PropertyCard";
import { PropertyCardSkeleton } from "../../components/Skeletons";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

const HERO_IMG =
  "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1800&q=85";

export default function HomePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchForm, setSearchForm] = useState({
    city: "",
    search: "",
    bedrooms: "",
    listing_type: "BUY",
    max_price: "",
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get("/properties/featured/")
      .then((res) => {
        if (active) setFeatured(res.data || []);
      })
      .catch(() => {
        if (active) setFeatured([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchForm.listing_type) params.set("listing_type", searchForm.listing_type);
    if (searchForm.city) params.set("city", searchForm.city);
    if (searchForm.search) params.set("search", searchForm.search);
    if (searchForm.bedrooms) params.set("bedrooms", searchForm.bedrooms);
    if (searchForm.max_price) params.set("max_price", searchForm.max_price);
    navigate(`/properties?${params.toString()}`);
  };

  const handleToggleFavourite = async (propertyId) => {
    if (!user) {
      showToast("Please log in to save favourite properties.", "info");
      navigate("/login");
      return;
    }
    try {
      const res = await api.post("/favourites/toggle/", { property_id: propertyId });
      setFeatured((prev) =>
        prev.map((p) =>
          p.id === propertyId ? { ...p, is_favourited: res.data.is_favourited } : p
        )
      );
      showToast(
        res.data.is_favourited ? "Saved to your favourites." : "Removed from favourites.",
        "success"
      );
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    }
  };

  const categories = [
    {
      title: "Luxury Builder Floors",
      subtitle: "Sector 15, 21C & Greenfields",
      type: "BUILDER_FLOOR",
      icon: HomeIcon,
    },
    {
      title: "High-Rise Apartments",
      subtitle: "Greater Faridabad & Noida",
      type: "APARTMENT",
      icon: Building,
    },
    {
      title: "Independent Villas",
      subtitle: "Surajkund & DLF Phase 4",
      type: "VILLA",
      icon: Sparkles,
    },
    {
      title: "Commercial Offices",
      subtitle: "Mathura Road & NH-19 Hubs",
      type: "OFFICE",
      icon: Landmark,
    },
  ];

  const testimonials = [
    {
      name: "Ankur Bhatia",
      role: "Homebuyer • Sector 15, Faridabad (Demo Review)",
      quote:
        "Instead of chasing dozens of WhatsApp forwards, EstatePro showed us verified floor plans, clear pricing, and scheduled our site visit within two hours.",
    },
    {
      name: "Meenakshi Grover",
      role: "Director • NCR Realty Partners (Demo Review)",
      quote:
        "Moving our inventory and enquiry follow-ups into one CRM dashboard stopped missed callbacks completely and improved our site-visit conversion rate.",
    },
    {
      name: "Rohan Taneja",
      role: "Investor • Greater Faridabad (Demo Review)",
      quote:
        "Transparent status tracking on every enquiry and quick advisor updates made shortlisting commercial & residential properties effortless.",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Hero Section inspired by Dribbble Shot 1 */}
      <section className="relative min-h-[680px] lg:min-h-[720px] flex items-end pb-14 pt-28 overflow-hidden">
        <img
          src={HERO_IMG}
          alt="Luxury Residence in Delhi NCR"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-900/85 via-navy-900/55 to-navy-900/35" />

        <Navbar overlay />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            {/* Hero Headline */}
            <div className="lg:col-span-7 text-white space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full glass-pill px-4 py-1.5 text-xs font-semibold tracking-wide text-teal-100">
                <MapPin className="h-3.5 w-3.5 text-teal-400" />
                <span>Faridabad & Delhi NCR • Verified Inventory & CRM</span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold leading-[1.08] tracking-tight">
                Discover Your Perfect <br className="hidden sm:inline" />
                Abode Confidently
              </h1>
              <p className="text-base sm:text-lg text-slate-200 max-w-xl leading-relaxed">
                Explore curated residences, builder floors, and Grade-A
                commercial spaces across Faridabad, Gurugram, and Noida — backed
                by instant advisor follow-ups.
              </p>
              <div className="flex flex-wrap items-center gap-6 pt-2 text-sm text-slate-200">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-teal-400" />
                  <span>Verified Listings</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-teal-400" />
                  <span>Dedicated NCR Advisors</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-teal-400" />
                  <span>Direct Site Visits</span>
                </div>
              </div>
            </div>

            {/* Floating Search Card inspired by Dribbble Shot 1 */}
            <div className="lg:col-span-5">
              <form
                onSubmit={handleSearchSubmit}
                className="bg-white rounded-3xl p-6 sm:p-7 shadow-soft border border-white/60 space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-bold text-navy-900">
                    Find Homes That Match Your Lifestyle
                  </h2>
                  <div className="inline-flex rounded-full bg-slate-100 p-1 text-xs font-semibold">
                    {["BUY", "RENT"].map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() =>
                          setSearchForm((prev) => ({ ...prev, listing_type: mode }))
                        }
                        className={`px-3 py-1 rounded-full transition ${
                          searchForm.listing_type === mode
                            ? "bg-navy-800 text-white"
                            : "text-slate-600"
                        }`}
                      >
                        {mode === "BUY" ? "Buy" : "Rent"}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Location / City
                  </label>
                  <div className="relative">
                    <MapPin className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Faridabad, Sector 15, Gurugram..."
                      value={searchForm.city}
                      onChange={(e) =>
                        setSearchForm((p) => ({ ...p, city: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Property Keyword or Sector
                  </label>
                  <div className="relative">
                    <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Villa, Builder Floor, Neharpar..."
                      value={searchForm.search}
                      onChange={(e) =>
                        setSearchForm((p) => ({ ...p, search: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Minimum Bedrooms
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { label: "Any", val: "" },
                      { label: "2+ Bed", val: "2" },
                      { label: "3+ Bed", val: "3" },
                      { label: "4+ Bed", val: "4" },
                    ].map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() =>
                          setSearchForm((p) => ({ ...p, bedrooms: opt.val }))
                        }
                        className={`py-2 rounded-xl text-xs font-semibold border transition ${
                          searchForm.bedrooms === opt.val
                            ? "bg-navy-800 text-white border-navy-800"
                            : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Max Budget
                  </label>
                  <select
                    value={searchForm.max_price}
                    onChange={(e) =>
                      setSearchForm((p) => ({ ...p, max_price: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="">Any Budget</option>
                    <option value="100000">Up to ₹1 Lakh / mo (Rent)</option>
                    <option value="15000000">Up to ₹1.5 Cr</option>
                    <option value="30000000">Up to ₹3 Cr</option>
                    <option value="50000000">Up to ₹5 Cr</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3 text-sm shadow-sm transition flex items-center justify-center gap-2"
                >
                  <Search className="h-4 w-4" />
                  <span>Search Properties</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Property Categories */}
      <section className="py-16 bg-slate-50/70 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-teal-600">
                Curated Categories
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-navy-900 mt-1">
                Explore by Property Type
              </h2>
            </div>
            <Link
              to="/properties"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-800 hover:text-teal-600 transition"
            >
              <span>Browse All Inventory</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {categories.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.type}
                  to={`/properties?property_type=${cat.type}`}
                  className="group rounded-2xl bg-white p-6 border border-slate-200/80 shadow-card hover:border-teal-400 hover:shadow-soft transition-all"
                >
                  <div className="h-12 w-12 rounded-2xl bg-navy-50 text-navy-800 group-hover:bg-teal-600 group-hover:text-white flex items-center justify-center transition-colors mb-4">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-base font-bold text-navy-900">{cat.title}</h3>
                  <p className="text-xs text-slate-500 mt-1">{cat.subtitle}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-teal-600">
                Handpicked NCR Listings
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-navy-900 mt-1">
                Featured Properties
              </h2>
            </div>
            <Link
              to="/properties?is_featured=true"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-800 hover:text-teal-600"
            >
              <span>View Featured</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <PropertyCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featured.slice(0, 8).map((prop) => (
                <PropertyCard
                  key={prop.id}
                  property={prop}
                  onToggleFavourite={handleToggleFavourite}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-16 bg-navy-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-4">
              <span className="text-xs font-bold uppercase tracking-widest text-teal-400">
                Built for Modern Agencies
              </span>
              <h2 className="text-3xl font-bold leading-tight">
                No More Scattered Excel Sheets or Missed Follow-Ups
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                EstatePro replaces manual WhatsApp photo sharing and paper
                enquiry registers with a unified customer showcase, agent lead
                workspace, and real-time owner analytics dashboard.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  to="/contact"
                  className="rounded-xl bg-teal-500 hover:bg-teal-600 text-white px-5 py-2.5 text-sm font-semibold transition"
                >
                  Schedule Agency Demo
                </Link>
                <Link
                  to="/login"
                  className="rounded-xl border border-white/20 hover:bg-white/10 text-white px-5 py-2.5 text-sm font-semibold transition"
                >
                  Try Live CRM Dashboards
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="rounded-2xl bg-white/5 border border-white/10 p-6">
                <ShieldCheck className="h-7 w-7 text-teal-400 mb-3" />
                <h3 className="font-bold text-base">Role-Enforced Security</h3>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                  Strict backend permission boundaries for Customers, Agents,
                  and Admins.
                </p>
              </div>
              <div className="rounded-2xl bg-white/5 border border-white/10 p-6">
                <TrendingUp className="h-7 w-7 text-teal-400 mb-3" />
                <h3 className="font-bold text-base">Instant Lead Routing</h3>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                  Every property enquiry auto-creates a trackable CRM lead with
                  follow-up dates.
                </p>
              </div>
              <div className="rounded-2xl bg-white/5 border border-white/10 p-6">
                <Building className="h-7 w-7 text-teal-400 mb-3" />
                <h3 className="font-bold text-base">Central Inventory</h3>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                  Publish, feature, or mark properties Sold/Rented in one click
                  from Admin CRM.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-teal-600">
              Fictional Demo Testimonials
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-navy-900 mt-1">
              Trusted by NCR Homebuyers & Realty Teams
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div
                key={t.name}
                className="rounded-2xl bg-white p-6 border border-slate-200/80 shadow-card flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 text-amber-400 mb-3">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    "{t.quote}"
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-slate-100">
                  <p className="text-sm font-bold text-navy-900">{t.name}</p>
                  <p className="text-xs text-slate-500">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
