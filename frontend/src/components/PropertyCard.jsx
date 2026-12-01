import { Link } from "react-router-dom";
import { Bath, BedDouble, Heart, MapPin, Maximize2 } from "lucide-react";
import { formatArea, formatINR, labelize } from "../utils/formatters";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=900&q=80";

export default function PropertyCard({ property, onToggleFavourite }) {
  const imgUrl = property.primary_image || property.images?.[0]?.url || FALLBACK_IMAGE;

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-card hover:shadow-soft hover:-translate-y-0.5 transition-all duration-200 flex flex-col">
      <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
        <Link to={`/properties/${property.id}`} className="block w-full h-full">
          <img
            src={imgUrl}
            alt={property.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        </Link>

        {/* Price Pill inspired by Shot 2 */}
        <div className="absolute bottom-3 left-3 rounded-full bg-white/95 backdrop-blur px-3.5 py-1.5 text-sm font-bold text-navy-900 shadow-sm">
          {formatINR(property.price, property.listing_type)}
        </div>

        {/* Listing Type / Status Badges */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span className="rounded-full bg-navy-900/85 backdrop-blur text-white px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide">
            {property.listing_type === "RENT" ? "For Rent" : "For Sale"}
          </span>
          {property.status !== "AVAILABLE" && (
            <span className="rounded-full bg-rose-600 text-white px-2.5 py-1 text-[11px] font-semibold uppercase">
              {property.status}
            </span>
          )}
        </div>

        {/* Favourite Heart */}
        {onToggleFavourite && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onToggleFavourite(property.id);
            }}
            className={`absolute top-3 right-3 h-9 w-9 rounded-full flex items-center justify-center backdrop-blur transition ${
              property.is_favourited
                ? "bg-rose-500 text-white shadow-sm"
                : "bg-white/90 text-slate-700 hover:bg-white hover:text-rose-500"
            }`}
            title={property.is_favourited ? "Remove from favourites" : "Save property"}
          >
            <Heart
              className="h-4 w-4"
              fill={property.is_favourited ? "currentColor" : "none"}
            />
          </button>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-600">
            {labelize(property.property_type)}
          </span>
          <span className="text-[11px] text-slate-400 font-medium">
            {labelize(property.furnishing_status)}
          </span>
        </div>

        <Link
          to={`/properties/${property.id}`}
          className="text-base font-bold text-navy-900 hover:text-teal-600 transition line-clamp-1"
        >
          {property.title}
        </Link>

        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500 line-clamp-1">
          <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <span>
            {property.sector_locality}, {property.city}
          </span>
        </p>

        {/* 3-Column Spec Grid inspired by Shot 2 */}
        <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-3 gap-2 text-xs">
          <div>
            <p className="text-[11px] text-slate-400">Built-up Area</p>
            <p className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
              <Maximize2 className="h-3 w-3 text-teal-600 shrink-0" />
              <span className="truncate">{formatArea(property.area, property.area_unit)}</span>
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">Bedrooms</p>
            <p className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
              <BedDouble className="h-3 w-3 text-teal-600 shrink-0" />
              <span>{property.bedrooms > 0 ? `${property.bedrooms} Beds` : "N/A"}</span>
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">Bathrooms</p>
            <p className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
              <Bath className="h-3 w-3 text-teal-600 shrink-0" />
              <span>{property.bathrooms > 0 ? `${property.bathrooms} Baths` : "N/A"}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
