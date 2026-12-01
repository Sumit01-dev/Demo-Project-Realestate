import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  ImagePlus,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import api, { getErrorMessage } from "../../api/client";
import { DashboardSkeleton, EmptyState, ErrorState } from "../../components/Skeletons";
import { useToast } from "../../context/ToastContext";
import { formatArea, formatINR, labelize } from "../../utils/formatters";

const EMPTY_FORM = {
  title: "",
  description: "",
  listing_type: "BUY",
  category: "RESIDENTIAL",
  property_type: "APARTMENT",
  price: "",
  city: "Faridabad",
  sector_locality: "",
  address: "",
  bedrooms: 3,
  bathrooms: 2,
  area: "",
  area_unit: "SQ_FT",
  furnishing_status: "SEMI_FURNISHED",
  status: "AVAILABLE",
  is_featured: false,
  is_published: true,
  assigned_agent: "",
  amenity_ids: [],
  image_url: "",
};

export default function AdminPropertiesPage() {
  const { showToast } = useToast();
  const [properties, setProperties] = useState([]);
  const [agents, setAgents] = useState([]);
  const [amenities, setAmenities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploadFiles, setUploadFiles] = useState([]);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [propRes, agentRes, amenRes] = await Promise.all([
        api.get("/properties/", { params: { page_size: 50, search: search || undefined } }),
        api.get("/admin/agents/"),
        api.get("/amenities/"),
      ]);
      setProperties(propRes.data.results || []);
      setAgents(agentRes.data || []);
      setAmenities(amenRes.data || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setUploadFiles([]);
    setModalOpen(true);
  };

  const openEdit = (prop) => {
    setEditingId(prop.id);
    setForm({
      title: prop.title,
      description: prop.description || "",
      listing_type: prop.listing_type,
      category: prop.category,
      property_type: prop.property_type,
      price: prop.price,
      city: prop.city,
      sector_locality: prop.sector_locality,
      address: prop.address,
      bedrooms: prop.bedrooms,
      bathrooms: prop.bathrooms,
      area: prop.area,
      area_unit: prop.area_unit,
      furnishing_status: prop.furnishing_status,
      status: prop.status,
      is_featured: prop.is_featured,
      is_published: prop.is_published,
      assigned_agent: prop.assigned_agent || "",
      amenity_ids: (prop.amenities || []).map((a) => a.id),
      image_url: "",
    });
    setUploadFiles([]);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        bedrooms: Number(form.bedrooms || 0),
        bathrooms: Number(form.bathrooms || 0),
        assigned_agent: form.assigned_agent ? Number(form.assigned_agent) : null,
      };
      delete payload.image_url;
      if (form.image_url?.trim()) {
        payload.image_urls = [form.image_url.trim()];
      }

      let savedProp;
      if (editingId) {
        const res = await api.patch(`/properties/${editingId}/`, payload);
        savedProp = res.data;
      } else {
        const res = await api.post("/properties/", payload);
        savedProp = res.data;
      }

      if (uploadFiles.length > 0 && savedProp?.id) {
        const fd = new FormData();
        uploadFiles.forEach((file) => fd.append("images", file));
        await api.post(`/properties/${savedProp.id}/images/`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      showToast(
        editingId ? "Property updated successfully." : "Property created!",
        "success"
      );
      setModalOpen(false);
      load();
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  };

  const quickPatch = async (prop, patch, msg) => {
    try {
      await api.patch(`/properties/${prop.id}/`, patch);
      showToast(msg, "success");
      load();
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    }
  };

  const handleDelete = async (prop) => {
    if (!window.confirm(`Delete "${prop.title}" permanently?`)) return;
    try {
      await api.delete(`/properties/${prop.id}/`);
      showToast("Property deleted.", "info");
      load();
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    }
  };

  const toggleAmenity = (id) => {
    setForm((prev) => ({
      ...prev,
      amenity_ids: prev.amenity_ids.includes(id)
        ? prev.amenity_ids.filter((a) => a !== id)
        : [...prev.amenity_ids, id],
    }));
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-card flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search properties by title, city, sector..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2 text-sm"
          />
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white px-4 py-2.5 text-xs font-semibold transition"
        >
          <Plus className="h-4 w-4" />
          <span>Add Property</span>
        </button>
      </div>

      {loading ? (
        <DashboardSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : properties.length === 0 ? (
        <EmptyState title="No properties in inventory" />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Property</th>
                  <th className="px-5 py-3">Price</th>
                  <th className="px-5 py-3">Type / Area</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Visibility</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {properties.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-navy-900">{p.title}</p>
                      <p className="text-xs text-slate-500">
                        {p.sector_locality}, {p.city}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-navy-900">
                      {formatINR(p.price, p.listing_type)}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      {labelize(p.property_type)} • {formatArea(p.area, p.area_unit)}
                    </td>
                    <td className="px-5 py-3.5">
                      <select
                        value={p.status}
                        onChange={(e) =>
                          quickPatch(
                            p,
                            { status: e.target.value },
                            `Marked as ${e.target.value}`
                          )
                        }
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold bg-white"
                      >
                        <option value="AVAILABLE">Available</option>
                        <option value="SOLD">Sold</option>
                        <option value="RENTED">Rented</option>
                      </select>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() =>
                            quickPatch(
                              p,
                              { is_published: !p.is_published },
                              p.is_published ? "Property unpublished" : "Property published"
                            )
                          }
                          className={`p-1.5 rounded-lg border text-xs ${
                            p.is_published
                              ? "bg-teal-50 text-teal-700 border-teal-200"
                              : "bg-slate-100 text-slate-500 border-slate-200"
                          }`}
                          title={p.is_published ? "Published" : "Unpublished"}
                        >
                          {p.is_published ? (
                            <Eye className="h-3.5 w-3.5" />
                          ) : (
                            <EyeOff className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          onClick={() =>
                            quickPatch(
                              p,
                              { is_featured: !p.is_featured },
                              p.is_featured ? "Removed from featured" : "Marked as featured"
                            )
                          }
                          className={`p-1.5 rounded-lg border text-xs ${
                            p.is_featured
                              ? "bg-amber-50 text-amber-600 border-amber-200"
                              : "bg-slate-100 text-slate-400 border-slate-200"
                          }`}
                          title="Toggle Featured"
                        >
                          <Star className="h-3.5 w-3.5" fill={p.is_featured ? "currentColor" : "none"} />
                        </button>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => openEdit(p)}
                          className="p-2 rounded-lg bg-slate-100 hover:bg-navy-800 hover:text-white text-slate-700 transition"
                          title="Edit"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(p)}
                          className="p-2 rounded-lg bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-600 transition"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Property Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-3xl border border-slate-200 shadow-soft max-w-3xl w-full max-h-[92vh] overflow-y-auto p-6 space-y-5"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-bold text-navy-900">
                {editingId ? "Edit Property Listing" : "Add New Property"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Property Title
                </label>
                <input
                  required
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="e.g. Emerald 4 BHK Builder Floor in Sector 15"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Listing Type
                </label>
                <select
                  value={form.listing_type}
                  onChange={(e) => setForm((p) => ({ ...p, listing_type: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 bg-white"
                >
                  <option value="BUY">Buy</option>
                  <option value="RENT">Rent</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Category
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 bg-white"
                >
                  <option value="RESIDENTIAL">Residential</option>
                  <option value="COMMERCIAL">Commercial</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Property Type
                </label>
                <select
                  value={form.property_type}
                  onChange={(e) => setForm((p) => ({ ...p, property_type: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 bg-white"
                >
                  <option value="APARTMENT">Apartment</option>
                  <option value="BUILDER_FLOOR">Builder Floor</option>
                  <option value="VILLA">Villa</option>
                  <option value="PLOT">Plot</option>
                  <option value="OFFICE">Office</option>
                  <option value="SHOP">Shop</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Price (₹)
                </label>
                <input
                  required
                  type="number"
                  min="1"
                  value={form.price}
                  onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  City
                </label>
                <input
                  required
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Sector / Locality
                </label>
                <input
                  required
                  type="text"
                  value={form.sector_locality}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, sector_locality: e.target.value }))
                  }
                  placeholder="Sector 15 / Greater Faridabad"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Full Address
                </label>
                <input
                  required
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Bedrooms
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.bedrooms}
                    onChange={(e) => setForm((p) => ({ ...p, bedrooms: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Bathrooms
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.bathrooms}
                    onChange={(e) => setForm((p) => ({ ...p, bathrooms: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Area
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={form.area}
                    onChange={(e) => setForm((p) => ({ ...p, area: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Unit
                  </label>
                  <select
                    value={form.area_unit}
                    onChange={(e) => setForm((p) => ({ ...p, area_unit: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 bg-white"
                  >
                    <option value="SQ_FT">sq.ft</option>
                    <option value="SQ_YD">sq.yd</option>
                    <option value="ACRES">acres</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Furnishing
                </label>
                <select
                  value={form.furnishing_status}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, furnishing_status: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 bg-white"
                >
                  <option value="FURNISHED">Furnished</option>
                  <option value="SEMI_FURNISHED">Semi-Furnished</option>
                  <option value="UNFURNISHED">Unfurnished</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Assigned Agent
                </label>
                <select
                  value={form.assigned_agent}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, assigned_agent: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 bg-white"
                >
                  <option value="">Unassigned</option>
                  {agents.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Description
                </label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, description: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2"
                />
              </div>

              {/* Amenities */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-2">
                  Amenities
                </label>
                <div className="flex flex-wrap gap-2">
                  {amenities.map((am) => {
                    const active = form.amenity_ids.includes(am.id);
                    return (
                      <button
                        key={am.id}
                        type="button"
                        onClick={() => toggleAmenity(am.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                          active
                            ? "bg-teal-600 text-white border-teal-600"
                            : "bg-slate-50 text-slate-600 border-slate-200"
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{am.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Image URL or File Upload */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Add Image URL (optional)
                </label>
                <input
                  type="url"
                  value={form.image_url}
                  onChange={(e) => setForm((p) => ({ ...p, image_url: e.target.value }))}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Upload Property Photos (JPG/PNG/WEBP, max 5MB)
                </label>
                <label className="flex items-center gap-2 rounded-xl border border-dashed border-slate-300 px-3.5 py-2 text-xs text-slate-600 cursor-pointer hover:bg-slate-50">
                  <ImagePlus className="h-4 w-4 text-teal-600" />
                  <span>
                    {uploadFiles.length > 0
                      ? `${uploadFiles.length} file(s) selected`
                      : "Choose images..."}
                  </span>
                  <input
                    type="file"
                    multiple
                    accept=".jpg,.jpeg,.png,.webp"
                    onChange={(e) => setUploadFiles(Array.from(e.target.files || []))}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="sm:col-span-2 flex items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_published}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, is_published: e.target.checked }))
                    }
                    className="rounded text-teal-600"
                  />
                  <span>Published on Website</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, is_featured: e.target.checked }))
                    }
                    className="rounded text-teal-600"
                  />
                  <span>Feature on Homepage</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 rounded-xl bg-navy-800 hover:bg-navy-900 text-white text-xs font-semibold disabled:opacity-50"
              >
                {saving ? "Saving..." : editingId ? "Update Property" : "Create Property"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
