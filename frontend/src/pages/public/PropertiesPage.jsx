import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  LayoutGrid,
  MapPin,
  Map as MapIcon,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import api, { getErrorMessage } from "../../api/client";
import PropertyCard from "../../components/PropertyCard";
import {
  EmptyState,
  ErrorState,
  PropertyCardSkeleton,
} from "../../components/Skeletons";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { formatINR } from "../../utils/formatters";

export default function PropertiesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [properties, setProperties] = useState([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [viewMode, setViewMode] = useState("grid");

  const [filters, setFilters] = useState({
    listing_type: searchParams.get("listing_type") || "",
    category: searchParams.get("category") || "",
    property_type: searchParams.get("property_type") || "",
    city: searchParams.get("city") || "",
    sector_locality: searchParams.get("sector_locality") || "",
    min_price: searchParams.get("min_price") || "",
    max_price: searchParams.get("max_price") || "",
    bedrooms: searchParams.get("bedrooms") || "",
    furnishing_status: searchParams.get("furnishing_status") || "",
    search: searchParams.get("search") || "",
    ordering: searchParams.get("ordering") || "-created_at",
    page: Number(searchParams.get("page") || 1),
  });

  const fetchProperties = useCallback(async (activeFilters) => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      Object.entries(activeFilters).forEach(([k, v]) => {
        if (v !== "" && v !== null && v !== undefined) params[k] = v;
      });
      const res = await api.get("/properties/", { params });
      setProperties(res.data.results || []);
      setCount(res.data.count || 0);
    } catch (err) {
      setError(getErrorMessage(err, "Could not load properties."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProperties(filters);
  }, [fetchProperties, filters]);

  const applyFilterChange = (patch) => {
    const next = { ...filters, ...patch, page: 1 };
    setFilters(next);
    const params = new URLSearchParams();
    Object.entries(next).forEach(([k, v]) => {
      if (v !== "" && v !== null && v !== undefined && !(k === "page" && v === 1)) {
        params.set(k, String(v));
      }
    });
    setSearchParams(params);
  };

  const resetFilters = () => {
    const blank = {
      listing_type: "",
      category: "",
      property_type: "",
      city: "",
      sector_locality: "",
      min_price: "",
      max_price: "",
      bedrooms: "",
      furnishing_status: "",
      search: "",
      ordering: "-created_at",
      page: 1,
    };
    setFilters(blank);
    setSearchParams({});
  };

  const handleToggleFavourite = async (propertyId) => {
    if (!user) {
      showToast("Please log in to save favourite properties.", "info");
      navigate("/login");
      return;
    }
    try {
      const res = await api.post("/favourites/toggle/", { property_id: propertyId });
      setProperties((prev) =>
        prev.map((p) =>
          p.id === propertyId ? { ...p, is_favourited: res.data.is_favourited } : p
        )
      );
      showToast(
        res.data.is_favourited ? "Added to favourites." : "Removed from favourites.",
        "success"
      );
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    }
  };

  const totalPages = Math.max(1, Math.ceil(count / 12));

  return (
    <div className="bg-slate-50/60 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-6">
        {/* Top Buy/Rent Pill Bar + Filter Strip inspired by Dribbble Shot 2 */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              {[
                { label: "All Properties", val: "" },
                { label: "Buy", val: "BUY" },
                { label: "Rent", val: "RENT" },
              ].map((tab) => (
                <button
                  key={tab.label}
                  onClick={() => applyFilterChange({ listing_type: tab.val })}
                  className={`px-5 py-2 rounded-full text-sm font-semibold transition ${
                    filters.listing_type === tab.val
                      ? "bg-navy-800 text-white shadow-sm"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-navy-900"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <div className="relative lg:col-span-2">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search title, sector, locality..."
                value={filters.search}
                onChange={(e) => applyFilterChange({ search: e.target.value })}
                className="w-full rounded-full border border-slate-200 pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <select
              value={filters.city}
              onChange={(e) => applyFilterChange({ city: e.target.value })}
              className="rounded-full border border-slate-200 px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="">All NCR Cities</option>
              <option value="Faridabad">Faridabad</option>
              <option value="Gurugram">Gurugram</option>
              <option value="Noida">Noida</option>
              <option value="New Delhi">New Delhi</option>
            </select>

            <select
              value={filters.property_type}
              onChange={(e) => applyFilterChange({ property_type: e.target.value })}
              className="rounded-full border border-slate-200 px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="">Property Type</option>
              <option value="APARTMENT">Apartment</option>
              <option value="BUILDER_FLOOR">Builder Floor</option>
              <option value="VILLA">Villa</option>
              <option value="PLOT">Plot</option>
              <option value="OFFICE">Office</option>
              <option value="SHOP">Shop</option>
            </select>

            <select
              value={filters.bedrooms}
              onChange={(e) => applyFilterChange({ bedrooms: e.target.value })}
              className="rounded-full border border-slate-200 px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="">Bedrooms</option>
              <option value="2">2+ Bedrooms</option>
              <option value="3">3+ Bedrooms</option>
              <option value="4">4+ Bedrooms</option>
              <option value="5">5+ Bedrooms</option>
            </select>

            <select
              value={filters.furnishing_status}
              onChange={(e) => applyFilterChange({ furnishing_status: e.target.value })}
              className="rounded-full border border-slate-200 px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="">Furnishing</option>
              <option value="FURNISHED">Furnished</option>
              <option value="SEMI_FURNISHED">Semi-Furnished</option>
              <option value="UNFURNISHED">Unfurnished</option>
            </select>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            <select
              value={filters.category}
              onChange={(e) => applyFilterChange({ category: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-medium bg-slate-50"
            >
              <option value="">All Categories</option>
              <option value="RESIDENTIAL">Residential</option>
              <option value="COMMERCIAL">Commercial</option>
            </select>
            <input
              type="number"
              placeholder="Min Price (₹)"
              value={filters.min_price}
              onChange={(e) => applyFilterChange({ min_price: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs bg-slate-50"
            />
            <input
              type="number"
              placeholder="Max Price (₹)"
              value={filters.max_price}
              onChange={(e) => applyFilterChange({ max_price: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs bg-slate-50"
            />
            <select
              value={filters.ordering}
              onChange={(e) => applyFilterChange({ ordering: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-medium bg-slate-50"
            >
              <option value="-created_at">Sort: Newest First</option>
              <option value="price">Price: Low to High</option>
              <option value="-price">Price: High to Low</option>
              <option value="-area">Area: Largest First</option>
            </select>
          </div>
        </div>

        {/* Results Header + View Mode Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <SlidersHorizontal className="h-4 w-4 text-teal-600" />
            <span>
              Result <strong className="text-navy-900">{count}</strong> properties
            </span>
          </div>

          <div className="inline-flex rounded-full bg-white border border-slate-200 p-1">
            <button
              onClick={() => setViewMode("grid")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                viewMode === "grid"
                  ? "bg-navy-800 text-white"
                  : "text-slate-600 hover:text-navy-900"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>List</span>
            </button>
            <button
              onClick={() => setViewMode("map")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                viewMode === "map"
                  ? "bg-navy-800 text-white"
                  : "text-slate-600 hover:text-navy-900"
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
              <span>Map Directory</span>
            </button>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <PropertyCardSkeleton key={i} />
            ))}
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={() => fetchProperties(filters)} />
        ) : properties.length === 0 ? (
          <EmptyState
            title="No matching properties found"
            description="Try widening your budget, clearing the bedroom filter, or searching across all Delhi NCR locations."
            action={
              <button
                onClick={resetFilters}
                className="px-4 py-2 rounded-xl bg-navy-800 text-white text-xs font-semibold"
              >
                Show All Properties
              </button>
            }
          />
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {properties.map((prop) => (
              <PropertyCard
                key={prop.id}
                property={prop}
                onToggleFavourite={handleToggleFavourite}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-card space-y-4">
            <h3 className="text-base font-bold text-navy-900">
              NCR Sector Pin Directory
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {properties.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-4 p-4 rounded-2xl border border-slate-200 hover:border-teal-400 transition"
                >
                  <div className="min-w-0">
                    <Link
                      to={`/properties/${p.id}`}
                      className="text-sm font-bold text-navy-900 hover:text-teal-600 truncate block"
                    >
                      {p.title}
                    </Link>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="h-3.5 w-3.5 text-teal-600 shrink-0" />
                      <span className="truncate">{p.address}</span>
                    </p>
                    <p className="text-xs font-bold text-teal-700 mt-1">
                      {formatINR(p.price, p.listing_type)}
                    </p>
                  </div>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      `${p.sector_locality}, ${p.city}`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 px-3 py-1.5 rounded-xl bg-navy-50 text-navy-800 hover:bg-navy-800 hover:text-white text-xs font-semibold transition"
                  >
                    Open Map
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 pt-4">
            <button
              disabled={filters.page <= 1}
              onClick={() =>
                setFilters((p) => ({ ...p, page: Math.max(1, p.page - 1) }))
              }
              className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-xs font-semibold text-slate-600">
              Page {filters.page} of {totalPages}
            </span>
            <button
              disabled={filters.page >= totalPages}
              onClick={() =>
                setFilters((p) => ({ ...p, page: Math.min(totalPages, p.page + 1) }))
              }
              className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
