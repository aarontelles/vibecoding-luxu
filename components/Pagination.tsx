import Link from "next/link";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  basePath?: string;
  listingType?: string;
}

export default function Pagination({
  currentPage,
  totalPages,
  basePath = "/",
  listingType,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  function buildHref(page: number) {
    const params = new URLSearchParams();
    params.set("page", String(page));
    if (listingType) params.set("filter", listingType);
    return `${basePath}?${params.toString()}`;
  }

  // Build page number array with ellipsis logic
  const pages: (number | "...")[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (currentPage > 3) pages.push("...");
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (currentPage < totalPages - 2) pages.push("...");
    pages.push(totalPages);
  }

  const prevPage = currentPage > 1 ? currentPage - 1 : null;
  const nextPage = currentPage < totalPages ? currentPage + 1 : null;

  return (
    <nav
      aria-label="Pagination"
      className="mt-12 flex items-center justify-center gap-1"
    >
      {/* Prev */}
      {prevPage ? (
        <Link
          href={buildHref(prevPage)}
          className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-white border border-nordic-dark/10 text-nordic-dark text-sm font-medium hover:border-mosque hover:text-mosque transition-all hover:shadow-md"
        >
          <span className="material-icons text-base">arrow_back</span>
          Anterior
        </Link>
      ) : (
        <span className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-white border border-nordic-dark/5 text-nordic-muted text-sm font-medium cursor-not-allowed opacity-50">
          <span className="material-icons text-base">arrow_back</span>
          Anterior
        </span>
      )}

      {/* Page numbers */}
      <div className="flex items-center gap-1 mx-2">
        {pages.map((p, idx) =>
          p === "..." ? (
            <span
              key={`ellipsis-${idx}`}
              className="w-9 h-9 flex items-center justify-center text-nordic-muted text-sm"
            >
              …
            </span>
          ) : (
            <Link
              key={p}
              href={buildHref(p)}
              aria-current={p === currentPage ? "page" : undefined}
              className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-medium transition-all ${
                p === currentPage
                  ? "bg-nordic-dark text-white shadow-sm"
                  : "bg-white border border-nordic-dark/10 text-nordic-dark hover:border-mosque hover:text-mosque"
              }`}
            >
              {p}
            </Link>
          )
        )}
      </div>

      {/* Next */}
      {nextPage ? (
        <Link
          href={buildHref(nextPage)}
          className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-white border border-nordic-dark/10 text-nordic-dark text-sm font-medium hover:border-mosque hover:text-mosque transition-all hover:shadow-md"
        >
          Siguiente
          <span className="material-icons text-base">arrow_forward</span>
        </Link>
      ) : (
        <span className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-white border border-nordic-dark/5 text-nordic-muted text-sm font-medium cursor-not-allowed opacity-50">
          Siguiente
          <span className="material-icons text-base">arrow_forward</span>
        </span>
      )}
    </nav>
  );
}
