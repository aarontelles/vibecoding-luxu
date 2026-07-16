"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";

import { useTranslation } from "./TranslationsProvider";

interface FiltersState {
  location: string;
  minPrice: string;
  maxPrice: string;
  propertyType: string;
  beds: number;
  baths: number;
  amenities: string[];
}

const DEFAULT_FILTERS: FiltersState = {
  location: "",
  minPrice: "",
  maxPrice: "",
  propertyType: "",
  beds: 0,
  baths: 0,
  amenities: [],
};

interface FiltersModalProps {
  isOpen: boolean;
  onClose: () => void;
  resultCount?: number;
}

export default function FiltersModal({ isOpen, onClose, resultCount = 0 }: FiltersModalProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { t } = useTranslation();

  const AMENITIES = [
    { key: "pool", icon: "pool", label: t("amenities.pool") },
    { key: "gym", icon: "fitness_center", label: t("amenities.gym") },
    { key: "parking", icon: "local_parking", label: t("amenities.parking") },
    { key: "smart-home", icon: "ac_unit", label: t("amenities.smart-home") },
    { key: "security", icon: "wifi", label: t("amenities.security") },
    { key: "terrace", icon: "deck", label: t("amenities.balcony") },
  ];

  const [filters, setFilters] = useState<FiltersState>(DEFAULT_FILTERS);
  const [mounted, setMounted] = useState(false);

  // Pre-populate fields from URL when modal opens
  useEffect(() => {
    if (isOpen) {
      setFilters({
        location: searchParams.get("q") ?? "",
        minPrice: searchParams.get("minPrice") ?? "",
        maxPrice: searchParams.get("maxPrice") ?? "",
        propertyType: searchParams.get("propertyType") ?? "",
        beds: parseInt(searchParams.get("beds") ?? "0", 10) || 0,
        baths: parseInt(searchParams.get("baths") ?? "0", 10) || 0,
        amenities: searchParams.get("amenities")?.split(",").filter(Boolean) ?? [],
      });
    }
  }, [isOpen, searchParams]);

  // Animate in
  useEffect(() => {
    if (isOpen) {
      requestAnimationFrame(() => setMounted(true));
      document.body.style.overflow = "hidden";
    } else {
      setMounted(false);
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const toggleAmenity = useCallback((key: string) => {
    setFilters(prev => ({
      ...prev,
      amenities: prev.amenities.includes(key)
        ? prev.amenities.filter(a => a !== key)
        : [...prev.amenities, key],
    }));
  }, []);

  const handleClear = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const handleApply = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", "1");

    // Location maps to the same `q` param used by the hero search bar
    if (filters.location) params.set("q", filters.location);
    else params.delete("q");
    params.delete("location"); // clean up legacy param if present

    if (filters.minPrice) params.set("minPrice", filters.minPrice.replace(/,/g, ""));
    else params.delete("minPrice");

    if (filters.maxPrice) params.set("maxPrice", filters.maxPrice.replace(/,/g, ""));
    else params.delete("maxPrice");

    if (filters.propertyType) params.set("propertyType", filters.propertyType);
    else params.delete("propertyType");

    if (filters.beds > 0) params.set("beds", String(filters.beds));
    else params.delete("beds");

    if (filters.baths > 0) params.set("baths", String(filters.baths));
    else params.delete("baths");

    if (filters.amenities.length > 0) params.set("amenities", filters.amenities.join(","));
    else params.delete("amenities");

    router.push(`${pathname}?${params.toString()}`);
    onClose();
  }, [filters, pathname, router, searchParams, onClose]);

  const priceLabel = () => {
    const min = filters.minPrice ? `$${filters.minPrice}` : t("common.any");
    const max = filters.maxPrice ? `$${filters.maxPrice}` : t("common.any");
    if (min === t("common.any") && max === t("common.any")) return t("filtersModal.anyLocation");
    return `${min} – ${max}`;
  };

  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-300 ${mounted ? "opacity-100" : "opacity-0"}`}
      aria-modal="true"
      role="dialog"
      aria-labelledby="filters-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Panel */}
      <div
        className={`relative z-10 w-full max-w-2xl bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] transition-all duration-300 ${
          mounted ? "translate-y-0 scale-100" : "translate-y-4 scale-95"
        }`}
      >
        {/* Header */}
        <header className="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0 z-30">
          <h2 id="filters-title" className="text-2xl font-semibold tracking-tight text-gray-900">
            {t("filtersModal.title")}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-500"
            aria-label="Close filters"
          >
            <span className="material-icons">close</span>
          </button>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto hide-scroll p-8 space-y-10">

          {/* Section 1: Location */}
          <section>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              {t("filtersModal.location")}
            </label>
            <div className="relative group">
              <span className="material-icons absolute left-4 top-3.5 text-gray-400 group-focus-within:text-mosque transition-colors">
                location_on
              </span>
              <input
                id="filter-location"
                type="text"
                placeholder="City, neighborhood, or address"
                value={filters.location}
                onChange={e => setFilters(prev => ({ ...prev, location: e.target.value }))}
                className="w-full pl-12 pr-4 py-3 bg-gray-50 border-0 rounded-lg text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-mosque focus:bg-white transition-all shadow-sm outline-none"
              />
            </div>
          </section>

          {/* Section 2: Price Range */}
          <section>
            <div className="flex justify-between items-end mb-4">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">
                {t("filtersModal.priceRange")}
              </label>
              <span className="text-sm font-medium text-mosque">{priceLabel()}</span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-3 rounded-lg border border-transparent focus-within:border-mosque/30 transition-colors">
                <label className="block text-[10px] text-gray-500 uppercase font-medium mb-1">
                  Min Price
                </label>
                <div className="flex items-center">
                  <span className="text-gray-400 mr-1">$</span>
                  <input
                    id="filter-min-price"
                    type="text"
                    inputMode="numeric"
                    placeholder="500,000"
                    value={filters.minPrice}
                    onChange={e => setFilters(prev => ({ ...prev, minPrice: e.target.value }))}
                    className="w-full bg-transparent border-0 p-0 text-gray-900 font-medium focus:ring-0 text-sm outline-none"
                  />
                </div>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg border border-transparent focus-within:border-mosque/30 transition-colors">
                <label className="block text-[10px] text-gray-500 uppercase font-medium mb-1">
                  Max Price
                </label>
                <div className="flex items-center">
                  <span className="text-gray-400 mr-1">$</span>
                  <input
                    id="filter-max-price"
                    type="text"
                    inputMode="numeric"
                    placeholder="5,000,000"
                    value={filters.maxPrice}
                    onChange={e => setFilters(prev => ({ ...prev, maxPrice: e.target.value }))}
                    className="w-full bg-transparent border-0 p-0 text-gray-900 font-medium focus:ring-0 text-sm outline-none"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Section 3: Property Details */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Property Type */}
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">
                {t("filtersModal.propertyType")}
              </label>
              <div className="relative">
                <select
                  id="filter-property-type"
                  value={filters.propertyType}
                  onChange={e => setFilters(prev => ({ ...prev, propertyType: e.target.value }))}
                  className="w-full bg-gray-50 border-0 rounded-lg py-3 pl-4 pr-10 text-gray-900 appearance-none focus:ring-2 focus:ring-mosque cursor-pointer outline-none"
                >
                  <option value="">{t("common.any")}</option>
                  <option value="house">{t("propertyType.house")}</option>
                  <option value="apartment">{t("propertyType.apartment")}</option>
                  <option value="villa">{t("propertyType.villa")}</option>
                  <option value="penthouse">{t("propertyType.penthouse")}</option>
                </select>
                <span className="material-icons absolute right-3 top-3 text-gray-400 pointer-events-none">
                  expand_more
                </span>
              </div>
            </div>

            {/* Rooms */}
            <div className="space-y-4">
              {/* Beds */}
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-900">{t("filtersModal.bedrooms")}</span>
                <div className="flex items-center space-x-3 bg-gray-50 rounded-full p-1">
                  <button
                    id="filter-beds-minus"
                    type="button"
                    onClick={() => setFilters(prev => ({ ...prev, beds: Math.max(0, prev.beds - 1) }))}
                    className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-500 hover:text-mosque disabled:opacity-40 transition-colors"
                    disabled={filters.beds === 0}
                    aria-label="Decrease bedrooms"
                  >
                    <span className="material-icons text-base">remove</span>
                  </button>
                  <span className="text-sm font-semibold w-6 text-center">
                    {filters.beds === 0 ? t("common.any") : `${filters.beds}+`}
                  </span>
                  <button
                    id="filter-beds-plus"
                    type="button"
                    onClick={() => setFilters(prev => ({ ...prev, beds: Math.min(10, prev.beds + 1) }))}
                    className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-mosque hover:bg-mosque hover:text-white transition-colors"
                    aria-label="Increase bedrooms"
                  >
                    <span className="material-icons text-base">add</span>
                  </button>
                </div>
              </div>

              {/* Baths */}
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-900">{t("filtersModal.bathrooms")}</span>
                <div className="flex items-center space-x-3 bg-gray-50 rounded-full p-1">
                  <button
                    id="filter-baths-minus"
                    type="button"
                    onClick={() => setFilters(prev => ({ ...prev, baths: Math.max(0, prev.baths - 1) }))}
                    className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-500 hover:text-mosque disabled:opacity-40 transition-colors"
                    disabled={filters.baths === 0}
                    aria-label="Decrease bathrooms"
                  >
                    <span className="material-icons text-base">remove</span>
                  </button>
                  <span className="text-sm font-semibold w-6 text-center">
                    {filters.baths === 0 ? t("common.any") : `${filters.baths}+`}
                  </span>
                  <button
                    id="filter-baths-plus"
                    type="button"
                    onClick={() => setFilters(prev => ({ ...prev, baths: Math.min(10, prev.baths + 1) }))}
                    className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-mosque hover:bg-mosque hover:text-white transition-colors"
                    aria-label="Increase bathrooms"
                  >
                    <span className="material-icons text-base">add</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Section 4: Amenities */}
          <section>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">
              {t("filtersModal.amenities")}
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {AMENITIES.map(({ key, icon, label }) => {
                const checked = filters.amenities.includes(key);
                return (
                  <label key={key} className="cursor-pointer group relative">
                    <input
                      type="checkbox"
                      className="peer sr-only"
                      checked={checked}
                      onChange={() => toggleAmenity(key)}
                      aria-label={label}
                    />
                    <div
                      className={`h-full px-4 py-3 rounded-lg border text-sm flex items-center justify-center gap-2 transition-all ${
                        checked
                          ? "border-mosque bg-mosque/5 text-mosque font-medium"
                          : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
                      }`}
                    >
                      <span
                        className={`material-icons text-lg transition-colors ${
                          checked ? "text-mosque" : "text-gray-400 group-hover:text-gray-500"
                        }`}
                      >
                        {icon}
                      </span>
                      {label}
                    </div>
                    {checked && (
                      <div className="absolute top-2 right-2 w-2 h-2 bg-mosque rounded-full" />
                    )}
                  </label>
                );
              })}
            </div>
          </section>
        </div>

        {/* Footer */}
        <footer className="bg-white border-t border-gray-100 px-8 py-6 sticky bottom-0 z-30 flex items-center justify-between">
          <button
            id="filter-clear-all"
            type="button"
            onClick={handleClear}
            className="px-6 py-3 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
          >
            {t("common.clear")}
          </button>
          <button
            id="filter-apply"
            type="button"
            onClick={handleApply}
            className="px-8 py-3 bg-mosque text-white text-sm font-medium rounded-lg hover:bg-mosque/90 transition-all shadow-md shadow-mosque/20 flex-1 sm:flex-none flex items-center gap-2"
          >
            {resultCount > 0 ? `${t("common.apply")} (${resultCount})` : t("common.apply")}
            <span className="material-icons text-sm">arrow_forward</span>
          </button>
        </footer>
      </div>
    </div>
  );
}
