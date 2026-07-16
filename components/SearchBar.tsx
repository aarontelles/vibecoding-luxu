"use client";

import { useState, useEffect, useTransition, Suspense } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import FiltersModal from "./FiltersModal";
import { useTranslation } from "./TranslationsProvider";

interface SearchBarProps {
  resultCount?: number;
  hasActiveFilters?: boolean;
}

export default function SearchBar({ resultCount = 0, hasActiveFilters = false }: SearchBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();
  const { t } = useTranslation();

  const PROPERTY_TYPES = [
    { label: t("common.all"), value: "" },
    { label: t("propertyType.house"), value: "house" },
    { label: t("propertyType.apartment"), value: "apartment" },
    { label: t("propertyType.villa"), value: "villa" },
    { label: t("propertyType.penthouse"), value: "penthouse" },
  ];

  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const activeType = searchParams.get("propertyType") ?? "";

  // Keep input in sync when URL changes externally (e.g. back/forward)
  useEffect(() => {
    setQuery(searchParams.get("q") ?? "");
  }, [searchParams]);

  function buildParams(overrides: Record<string, string | undefined>) {
    const next = new URLSearchParams(searchParams.toString());
    next.set("page", "1");
    for (const [key, val] of Object.entries(overrides)) {
      if (val) next.set(key, val);
      else next.delete(key);
    }
    return next.toString();
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    startTransition(() => {
      router.push(`${pathname}?${buildParams({ q: query || undefined })}`);
    });
  }

  function handleTypeClick(value: string) {
    startTransition(() => {
      router.push(`${pathname}?${buildParams({ propertyType: value || undefined })}`);
    });
  }

  return (
    <>
      {/* Hero search form */}
      <form onSubmit={handleSearch} className="relative group max-w-2xl mx-auto">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <span className="material-icons text-nordic-muted text-2xl group-focus-within:text-mosque transition-colors">
            search
          </span>
        </div>
        <input
          id="hero-search-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="block w-full pl-12 pr-36 py-4 rounded-xl border-none bg-white text-nordic-dark shadow-soft placeholder-nordic-muted/60 focus:ring-2 focus:ring-mosque focus:bg-white transition-all text-lg outline-none"
          placeholder={t("search.placeholder")}
          type="text"
          autoComplete="off"
        />
        <button
          id="hero-search-btn"
          type="submit"
          className="absolute inset-y-2 right-2 px-6 bg-mosque hover:bg-mosque/90 text-white font-medium rounded-lg transition-colors flex items-center justify-center shadow-lg shadow-mosque/20"
        >
          {t("search.button")}
        </button>
      </form>

      {/* Property type chips + Filters button */}
      <div className="flex items-center justify-center gap-3 overflow-x-auto hide-scroll py-2 px-4 -mx-4">
        {PROPERTY_TYPES.map(({ label, value }) => {
          const isActive = activeType === value;
          return (
            <button
              key={value || "all"}
              id={`type-chip-${value || "all"}`}
              onClick={() => handleTypeClick(value)}
              className={`whitespace-nowrap px-5 py-2 rounded-full text-sm font-medium transition-all ${
                isActive
                  ? "bg-nordic-dark text-white shadow-lg shadow-nordic-dark/10 hover:-translate-y-0.5"
                  : "bg-white border border-nordic-dark/5 text-nordic-muted hover:text-nordic-dark hover:border-mosque/50 hover:bg-mosque/5"
              }`}
            >
              {label}
            </button>
          );
        })}

        <div className="w-px h-6 bg-nordic-dark/10 mx-1 flex-shrink-0" />

        {/* Filters button inline so it's on the same row */}
        <button
          id="open-filters-btn"
          onClick={() => setFiltersOpen(true)}
          className={`relative whitespace-nowrap flex items-center gap-1.5 px-4 py-2 rounded-full font-medium text-sm transition-all ${
            hasActiveFilters
              ? "bg-mosque text-white shadow-md shadow-mosque/30 hover:bg-mosque/90"
              : "text-nordic-dark hover:bg-black/5"
          }`}
          aria-label="Open property filters"
        >
          <span className="material-icons text-base">tune</span>
          {t("common.filters")}
          {hasActiveFilters && (
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full border-2 border-mosque" />
          )}
        </button>
      </div>

      {/* Filters modal */}
      <Suspense>
        <FiltersModal
          isOpen={filtersOpen}
          onClose={() => setFiltersOpen(false)}
          resultCount={resultCount}
        />
      </Suspense>
    </>
  );
}
