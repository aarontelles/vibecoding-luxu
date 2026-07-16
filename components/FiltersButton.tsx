"use client";

import { useState, Suspense } from "react";
import FiltersModal from "./FiltersModal";

interface FiltersButtonProps {
  resultCount?: number;
  hasActiveFilters?: boolean;
}

export default function FiltersButton({ resultCount, hasActiveFilters }: FiltersButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        id="open-filters-btn"
        onClick={() => setOpen(true)}
        className={`relative whitespace-nowrap flex items-center gap-1.5 px-4 py-2 rounded-full font-medium text-sm transition-all ${
          hasActiveFilters
            ? "bg-mosque text-white shadow-md shadow-mosque/30 hover:bg-mosque/90"
            : "text-nordic-dark hover:bg-black/5"
        }`}
        aria-label="Open property filters"
      >
        <span className="material-icons text-base">tune</span>
        Filters
        {hasActiveFilters && (
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full border-2 border-mosque" />
        )}
      </button>

      <Suspense>
        <FiltersModal
          isOpen={open}
          onClose={() => setOpen(false)}
          resultCount={resultCount}
        />
      </Suspense>
    </>
  );
}
