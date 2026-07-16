import NavBar from "@/components/NavBar";
import FeaturedCard from "@/components/FeaturedCard";
import PropertyCard from "@/components/PropertyCard";
import Pagination from "@/components/Pagination";
import SearchBar from "@/components/SearchBar";
import { getFeaturedProperties, getMarketProperties, type MarketFilters } from "@/lib/properties";
import Link from "next/link";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { getDictionary, Locale, defaultLocale, locales } from "@/lib/i18n";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

function getString(val: string | string[] | undefined): string | undefined {
  return typeof val === "string" ? val : undefined;
}

function getPositiveInt(val: string | string[] | undefined): number | undefined {
  const n = parseInt(typeof val === "string" ? val : "", 10);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

export default async function Home({ searchParams }: { searchParams: SearchParams }) {
  const cookieStore = await cookies();
  const localeCookie = cookieStore.get("luxe_locale")?.value;
  const locale = (locales.includes(localeCookie as Locale) ? localeCookie : defaultLocale) as Locale;
  const t = await getDictionary(locale);

  const params = await searchParams;

  // Pagination
  const pageParam = typeof params.page === "string" ? parseInt(params.page, 10) : 1;
  const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;

  // Parse all filters from URL
  const rawListing = getString(params.filter);
  const rawPropertyType = getString(params.propertyType);
  const rawMinPrice = getPositiveInt(params.minPrice);
  const rawMaxPrice = getPositiveInt(params.maxPrice);
  const rawBeds = getPositiveInt(params.beds);
  const rawBaths = getPositiveInt(params.baths);
  const rawQuery = getString(params.q);

  const filters: MarketFilters = {
    listingType:
      rawListing === "sale" || rawListing === "rent" ? rawListing : undefined,
    propertyType:
      rawPropertyType === "house" ||
      rawPropertyType === "apartment" ||
      rawPropertyType === "villa" ||
      rawPropertyType === "penthouse"
        ? rawPropertyType
        : undefined,
    minPrice: rawMinPrice,
    maxPrice: rawMaxPrice,
    minBeds: rawBeds,
    minBaths: rawBaths,
    query: rawQuery,
  };

  const [featured, market] = await Promise.all([
    getFeaturedProperties(),
    getMarketProperties(page, filters),
  ]);

  const listingType = filters.listingType;

  const hasActiveFilters =
    !!filters.propertyType ||
    !!filters.minPrice ||
    !!filters.maxPrice ||
    !!filters.minBeds ||
    !!filters.minBaths;

  // Any active filter or search query hides the featured section
  const isFiltering =
    hasActiveFilters ||
    !!filters.listingType ||
    !!filters.query;

  const filterButtons: { label: string; value?: string }[] = [
    { label: t.common.all },
    { label: t.common.buy, value: "sale" },
    { label: t.common.rent, value: "rent" },
  ];

  return (
    <>
      <NavBar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">

        {/* Search & Hero Section */}
        <section className="py-12 md:py-16">
          <div className="max-w-3xl mx-auto text-center space-y-8">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-light text-nordic-dark leading-tight">
              {t.home.findYour} <span className="relative inline-block">
                <span className="relative z-10 font-medium">{t.home.sanctuary}</span>
                <span className="absolute bottom-2 left-0 w-full h-3 bg-mosque/20 -rotate-1 z-0"></span>
              </span>.
            </h1>

            {/*
              SearchBar is a Client Component.
              Suspense is required here because it uses useSearchParams().
              We pass resultCount + hasActiveFilters as server-computed props.
            */}
            <Suspense fallback={
              <div className="space-y-4">
                <div className="h-14 bg-white rounded-xl shadow-soft animate-pulse max-w-2xl mx-auto" />
                <div className="h-10 bg-white/50 rounded-full animate-pulse w-72 mx-auto" />
              </div>
            }>
              <SearchBar resultCount={market.count} hasActiveFilters={hasActiveFilters} />
            </Suspense>
          </div>
        </section>

        {/* Featured Collections Section */}
        {!isFiltering && featured.length > 0 && (
          <section className="mb-16">
            <div className="flex items-end justify-between mb-8">
              <div>
                <h2 className="text-2xl font-light text-nordic-dark">{t.home.featuredCollections}</h2>
                <p className="text-nordic-muted mt-1 text-sm">{t.home.featuredSubtitle}</p>
              </div>
              <a className="hidden sm:flex items-center gap-1 text-sm font-medium text-mosque hover:opacity-70 transition-opacity" href="#">
                {t.home.viewAll} <span className="material-icons text-sm">arrow_forward</span>
              </a>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {featured.map((p) => (
                <FeaturedCard key={p.id} property={p} dict={t} />
              ))}
            </div>
          </section>
        )}

        {/* New in Market Section */}
        <section>
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-2xl font-light text-nordic-dark">{t.home.newInMarket}</h2>
              <p className="text-nordic-muted mt-1 text-sm">
                {t.home.newSubtitle} {" "}
                <span className="text-mosque font-medium">{market.count} {t.home.propertiesCount}</span>
              </p>
            </div>

            {/* Buy / Rent / All tabs */}
            <div className="hidden md:flex bg-white p-1 rounded-lg">
              {filterButtons.map(({ label, value }) => {
                const isActive = value === listingType || (!value && !listingType);
                const href = value ? `/?filter=${value}&page=1` : "/?page=1";
                return (
                  <Link
                    key={label}
                    href={href}
                    className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-nordic-dark text-white shadow-sm"
                        : "text-nordic-muted hover:text-nordic-dark"
                    }`}
                  >
                    {label}
                  </Link>
                );
              })}
            </div>
          </div>

          {market.data.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {market.data.map((p) => (
                <PropertyCard key={p.id} property={p} dict={t} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 text-nordic-muted">
              <span className="material-icons text-5xl mb-4 block opacity-30">home_work</span>
              <p className="text-lg">No properties found for this filter.</p>
              <Link href="/" className="mt-4 inline-block text-mosque hover:underline">
                Clear filters
              </Link>
            </div>
          )}

          <Pagination
            currentPage={market.currentPage}
            totalPages={market.totalPages}
            listingType={listingType}
          />
        </section>

      </main>
    </>
  );
}
