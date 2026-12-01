import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  CheckCircle2,
  Heart,
  MapPin,
  Maximize2,
  MessageCircle,
  Printer,
  Send,
  Star,
  X,
} from "lucide-react";
import api, { getErrorMessage } from "../../api/client";
import PropertyCard from "../../components/PropertyCard";
import { ErrorState } from "../../components/Skeletons";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { formatArea, formatINR, labelize } from "../../utils/formatters";

const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80",
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1000&q=80",
  "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?w=1000&q=80",
];

export default function PropertyDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [property, setProperty] = useState(null);
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [galleryOpen, setGalleryOpen] = useState(false);

  const [enquiry, setEnquiry] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    message: "Hi, I am interested in this property. Please share more details and schedule a site visit.",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setEnquiry((prev) => ({
        ...prev,
        name: prev.name || user.name || "",
        email: prev.email || user.email || "",
        phone: prev.phone || user.phone || "",
      }));
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    Promise.all([
      api.get(`/properties/${id}/`),
      api.get("/properties/featured/"),
    ])
      .then(([detailRes, featRes]) => {
        if (!active) return;
        setProperty(detailRes.data);
        setRecommended(
          (featRes.data || []).filter((item) => String(item.id) !== String(id)).slice(0, 4)
        );
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, "Property not found."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleToggleFavourite = async () => {
    if (!user) {
      showToast("Please log in to save favourites.", "info");
      navigate("/login");
      return;
    }
    try {
      const res = await api.post("/favourites/toggle/", { property_id: property.id });
      setProperty((prev) => ({ ...prev, is_favourited: res.data.is_favourited }));
      showToast(
        res.data.is_favourited ? "Saved to favourites." : "Removed from favourites.",
        "success"
      );
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    }
  };

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post("/enquiries/", {
        property: property.id,
        name: enquiry.name,
        email: enquiry.email,
        phone: enquiry.phone,
        message: enquiry.message,
        source: "WEBSITE",
      });
      showToast("Enquiry submitted! An EstatePro advisor will contact you soon.", "success");
      setEnquiry((p) => ({
        ...p,
        message: "Thank you, looking forward to hearing back.",
      }));
    } catch (err) {
      showToast(getErrorMessage(err, "Failed to submit enquiry."), "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 animate-pulse space-y-6">
        <div className="h-[420px] rounded-3xl bg-slate-200" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 h-80 rounded-3xl bg-slate-200" />
          <div className="h-80 rounded-3xl bg-slate-200" />
        </div>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <ErrorState message={error || "Property unavailable"} />
      </div>
    );
  }

  const galleryImages =
    property.images?.length > 0
      ? property.images.map((i) => i.url)
      : FALLBACK_IMAGES;
  const mainImg = galleryImages[0];
  const sideImg1 = galleryImages[1] || galleryImages[0];
  const sideImg2 = galleryImages[2] || galleryImages[0];

  const agent = property.assigned_agent_details;
  const whatsappNumber =
    (agent?.agent_phone || import.meta.env.VITE_WHATSAPP_NUMBER || "919811004500").replace(
      /\D/g,
      ""
    );
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    `Hi, I'm interested in ${property.title} (${property.sector_locality}, ${property.city}) listed at ${formatINR(
      property.price,
      property.listing_type
    )} on EstatePro.`
  )}`;

  return (
    <div className="bg-white min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-10">
        {/* Back + Quick Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/properties"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-navy-900"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Properties</span>
          </Link>

          <div className="flex items-center gap-2.5 print:hidden">
            <button
              onClick={handleToggleFavourite}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border transition ${
                property.is_favourited
                  ? "bg-rose-50 text-rose-600 border-rose-200"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
              }`}
            >
              <Heart
                className="h-4 w-4"
                fill={property.is_favourited ? "currentColor" : "none"}
              />
              <span>{property.is_favourited ? "Saved" : "Save"}</span>
            </button>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              <Printer className="h-4 w-4" />
              <span>Print Brochure</span>
            </button>
          </div>
        </div>

        {/* 1 + 2 Asymmetric Gallery inspired by Dribbble Shot 3 */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 h-[360px] sm:h-[440px]">
          <div
            onClick={() => setGalleryOpen(true)}
            className="md:col-span-8 h-full rounded-3xl overflow-hidden bg-slate-100 cursor-pointer relative group"
          >
            <img
              src={mainImg}
              alt={property.title}
              className="w-full h-full object-cover group-hover:scale-[1.02] transition duration-500"
            />
          </div>
          <div className="hidden md:grid md:col-span-4 grid-rows-2 gap-4 h-full">
            <div
              onClick={() => setGalleryOpen(true)}
              className="rounded-3xl overflow-hidden bg-slate-100 cursor-pointer"
            >
              <img
                src={sideImg1}
                alt="Interior view"
                className="w-full h-full object-cover hover:scale-105 transition duration-500"
              />
            </div>
            <div
              onClick={() => setGalleryOpen(true)}
              className="rounded-3xl overflow-hidden bg-slate-100 cursor-pointer relative"
            >
              <img
                src={sideImg2}
                alt="More views"
                className="w-full h-full object-cover"
              />
              {galleryImages.length > 2 && (
                <div className="absolute inset-0 bg-navy-900/45 flex items-center justify-center text-white text-2xl font-bold">
                  +{galleryImages.length} Photos
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main 2-Column Details + Sticky Agent Enquiry Card (Shot 3) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-8">
            {/* Title & Price Header */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-3 py-1 rounded-full bg-navy-50 text-navy-800 text-xs font-bold">
                    {property.listing_type === "RENT" ? "For Rent" : "For Sale"}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-teal-50 text-teal-700 text-xs font-bold">
                    {labelize(property.property_type)}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {property.rating || "4.8"}
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
                  {property.title}
                </h1>
                <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-500">
                  <MapPin className="h-4 w-4 text-teal-600 shrink-0" />
                  <span>{property.address}</span>
                </p>
              </div>
              <div className="sm:text-right shrink-0">
                <p className="text-xs text-slate-400 font-medium">Asking Price</p>
                <p className="text-3xl font-extrabold text-navy-900">
                  {formatINR(property.price, property.listing_type)}
                </p>
              </div>
            </div>

            {/* Description */}
            <div>
              <h2 className="text-lg font-bold text-navy-900 mb-2">Description</h2>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {property.description}
              </p>
            </div>

            {/* Key Features & Amenities Box */}
            <div className="rounded-3xl border border-slate-200 p-6 space-y-5">
              <h2 className="text-lg font-bold text-navy-900">
                Key Features & Amenities
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2.5 text-sm">
                  <BedDouble className="h-5 w-5 text-teal-600 shrink-0" />
                  <div>
                    <p className="text-xs text-slate-400">Bedrooms</p>
                    <p className="font-bold text-navy-900">
                      {property.bedrooms > 0 ? `${property.bedrooms} Beds` : "N/A"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 text-sm">
                  <Bath className="h-5 w-5 text-teal-600 shrink-0" />
                  <div>
                    <p className="text-xs text-slate-400">Bathrooms</p>
                    <p className="font-bold text-navy-900">
                      {property.bathrooms > 0 ? `${property.bathrooms} Baths` : "N/A"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 text-sm">
                  <Maximize2 className="h-5 w-5 text-teal-600 shrink-0" />
                  <div>
                    <p className="text-xs text-slate-400">Area</p>
                    <p className="font-bold text-navy-900">
                      {formatArea(property.area, property.area_unit)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 text-sm">
                  <CheckCircle2 className="h-5 w-5 text-teal-600 shrink-0" />
                  <div>
                    <p className="text-xs text-slate-400">Furnishing</p>
                    <p className="font-bold text-navy-900">
                      {labelize(property.furnishing_status)}
                    </p>
                  </div>
                </div>
              </div>

              {property.amenities?.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {property.amenities.map((am) => (
                    <div
                      key={am.id}
                      className="flex items-center gap-2 text-sm text-slate-700 bg-slate-50 rounded-xl px-3.5 py-2.5"
                    >
                      <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0" />
                      <span className="font-medium">{am.name}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Property Specification Table */}
            <div className="rounded-3xl border border-slate-200 p-6">
              <h2 className="text-lg font-bold text-navy-900 mb-4">
                Property Overview & Location
              </h2>
              <div className="divide-y divide-slate-100 text-sm">
                <div className="py-3 flex justify-between">
                  <span className="text-slate-500">Status</span>
                  <span className="font-semibold text-navy-900">
                    {labelize(property.status)}
                  </span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-slate-500">Category</span>
                  <span className="font-semibold text-navy-900">
                    {labelize(property.category)}
                  </span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-slate-500">City & Locality</span>
                  <span className="font-semibold text-navy-900">
                    {property.sector_locality}, {property.city}
                  </span>
                </div>
                <div className="py-3 flex justify-between items-center">
                  <span className="text-slate-500">Google Maps</span>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      property.address
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-teal-600 hover:underline"
                  >
                    View Location on Google Maps →
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Sticky Agent & Enquiry Card inspired by Dribbble Shot 3 */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 print:hidden">
            <div className="rounded-3xl bg-slate-50 border border-slate-200/90 p-6 shadow-card space-y-5">
              <div className="flex items-center gap-3.5 pb-4 border-b border-slate-200">
                <img
                  src={
                    agent?.avatar_url ||
                    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80"
                  }
                  alt={agent?.name || "EstatePro Advisor"}
                  className="h-12 w-12 rounded-full object-cover border border-white shadow-sm"
                />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-navy-900 truncate">
                    {agent?.name || "EstatePro Advisory Desk"}
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    {agent?.designation || "Senior NCR Property Advisor"}
                  </p>
                </div>
              </div>

              <form onSubmit={handleEnquirySubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name
                  </label>
                  <input
                    required
                    type="text"
                    value={enquiry.name}
                    onChange={(e) =>
                      setEnquiry((p) => ({ ...p, name: e.target.value }))
                    }
                    placeholder="Amit Khanna"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address
                  </label>
                  <input
                    required
                    type="email"
                    value={enquiry.email}
                    onChange={(e) =>
                      setEnquiry((p) => ({ ...p, email: e.target.value }))
                    }
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    required
                    type="tel"
                    value={enquiry.phone}
                    onChange={(e) =>
                      setEnquiry((p) => ({ ...p, phone: e.target.value }))
                    }
                    placeholder="+91 98110 XXXXX"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Message
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={enquiry.message}
                    onChange={(e) =>
                      setEnquiry((p) => ({ ...p, message: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-navy-800 hover:bg-navy-900 disabled:opacity-60 text-white font-semibold py-3 text-sm transition flex items-center justify-center gap-2"
                >
                  <Send className="h-4 w-4" />
                  <span>{submitting ? "Submitting..." : "Submit Enquiry"}</span>
                </button>
              </form>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold py-2.5 text-sm transition flex items-center justify-center gap-2"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </aside>
        </div>

        {/* Recommended Properties */}
        {recommended.length > 0 && (
          <section className="pt-8 border-t border-slate-100 print:hidden">
            <h2 className="text-2xl font-bold text-navy-900 mb-6">
              Recommended Properties
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {recommended.map((item) => (
                <PropertyCard key={item.id} property={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Fullscreen Photo Lightbox */}
      {galleryOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 flex flex-col p-6 overflow-y-auto">
          <div className="flex justify-end mb-4">
            <button
              onClick={() => setGalleryOpen(false)}
              className="p-2 rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4">
            {galleryImages.map((src, idx) => (
              <img
                key={idx}
                src={src}
                alt={`Gallery ${idx + 1}`}
                className="w-full rounded-2xl object-cover max-h-[420px]"
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
