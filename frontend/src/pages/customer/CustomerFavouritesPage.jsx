import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../../api/client";
import PropertyCard from "../../components/PropertyCard";
import {
  EmptyState,
  ErrorState,
  PropertyCardSkeleton,
} from "../../components/Skeletons";
import { useToast } from "../../context/ToastContext";

export default function CustomerFavouritesPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/favourites/");
      setItems(res.data.results || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleToggle = async (propertyId) => {
    try {
      await api.post("/favourites/toggle/", { property_id: propertyId });
      setItems((prev) => prev.filter((f) => f.property !== propertyId));
      showToast("Removed from favourites.", "info");
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <PropertyCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (error) return <ErrorState message={error} onRetry={load} />;

  if (items.length === 0) {
    return (
      <EmptyState
        title="No saved properties yet"
        description="Tap the heart icon on any listing to compare and revisit homes later."
        action={
          <Link
            to="/properties"
            className="inline-block px-5 py-2.5 rounded-xl bg-navy-800 text-white text-xs font-semibold"
          >
            Browse Properties
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-navy-900">My Favourite Properties</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((fav) => (
          <PropertyCard
            key={fav.id}
            property={{ ...fav.property_details, is_favourited: true }}
            onToggleFavourite={handleToggle}
          />
        ))}
      </div>
    </div>
  );
}
