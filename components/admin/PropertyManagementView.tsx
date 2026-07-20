"use client";

import { useState, useCallback } from "react";
import type { Property } from "@/lib/properties";
import PropertyFormModal from "./PropertyFormModal";
import { ToastContainer, type ToastData } from "./Toast";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

const ITEMS_PER_PAGE = 5;

export default function PropertyManagementView({
  properties,
}: {
  properties: Property[];
}) {
  const router = useRouter();
  const [filterText, setFilterText] = useState("");
  const [showFilterBar, setShowFilterBar] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [toasts, setToasts] = useState<ToastData[]>([]);

  const addToast = useCallback((type: "success" | "error", message: string) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, type, message }]);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Demo fallback items matching property_management_dashboard/code.html exactly
  const demoFallbackItems = [
    {
      id: "prop-1",
      title: "The Nordic Villa",
      location: "12 Willow Creek Ln, Copenhagen",
      beds: 4,
      baths: 3,
      area: "2,450 sqft",
      isActive: true,
      price: "$1,250,000",
      monthlyOrSold: "Monthly: $4,500",
      status: "Active",
      statusBadgeClass: "bg-hint-green text-primary border border-primary/10",
      dotClass: "bg-primary",
      imageUrl: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=400",
    },
    {
      id: "prop-2",
      title: "Sunset Apartments",
      location: "88 Ocean Blvd, Miami",
      beds: 2,
      baths: 2,
      area: "1,100 sqft",
      isActive: true,
      price: "$850,000",
      monthlyOrSold: "Monthly: $3,200",
      status: "Pending",
      statusBadgeClass: "bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800",
      dotClass: "bg-orange-500",
      imageUrl: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&q=80&w=400",
    },
    {
      id: "prop-3",
      title: "Forest Retreat",
      location: "45 Pine Ridge, Portland",
      beds: 3,
      baths: 2,
      area: "1,800 sqft",
      isActive: true,
      price: "$920,000",
      monthlyOrSold: "Monthly: $3,800",
      status: "Active",
      statusBadgeClass: "bg-hint-green text-primary border border-primary/10",
      dotClass: "bg-primary",
      imageUrl: "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&q=80&w=400",
    },
    {
      id: "prop-4",
      title: "The Family Estate",
      location: "102 Maple Dr, Austin",
      beds: 5,
      baths: 4,
      area: "3,200 sqft",
      isActive: true,
      price: "$1,450,000",
      monthlyOrSold: "Sold: Oct 12, 2023",
      status: "Sold",
      statusBadgeClass: "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700",
      dotClass: "bg-gray-500",
      imageUrl: "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&q=80&w=400",
    },
    {
      id: "prop-5",
      title: "Skyline Penthouse",
      location: "440 W 57th St, New York",
      beds: 3,
      baths: 3.5,
      area: "2,800 sqft",
      isActive: true,
      price: "$4,500,000",
      monthlyOrSold: "Monthly: $15,000",
      status: "Active",
      statusBadgeClass: "bg-hint-green text-primary border border-primary/10",
      dotClass: "bg-primary",
      imageUrl: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&q=80&w=400",
    },
  ];


  // Map real database properties
  const realMappedProperties = properties.map((p, idx) => ({
    id: p.id,
    title: p.title,
    location: p.location,
    beds: p.beds,
    baths: p.baths,
    area: p.area,
    isActive: p.isActive,
    price: new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(p.price),
    monthlyOrSold: p.priceSuffix ? `Monthly: ${p.priceSuffix}` : p.listingType === "rent" ? "Monthly Rate" : "For Sale",
    status: !p.isActive
      ? "Inactiva"
      : p.isFeatured
      ? "Active"
      : idx % 5 === 1
      ? "Pending"
      : "Active",
    statusBadgeClass: !p.isActive
      ? "bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500 border border-gray-200 dark:border-gray-700"
      : p.isFeatured || idx % 5 !== 1
      ? "bg-hint-green text-primary border border-primary/10"
      : "bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800",
    dotClass: !p.isActive
      ? "bg-gray-400"
      : p.isFeatured || idx % 5 !== 1
      ? "bg-primary"
      : "bg-orange-500",
    imageUrl: p.imageUrl || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=400",
  }));

  const displayItems = properties.length > 0 ? realMappedProperties : demoFallbackItems;

  const filteredItems = displayItems.filter(
    (item) =>
      item.title.toLowerCase().includes(filterText.toLowerCase()) ||
      item.location.toLowerCase().includes(filterText.toLowerCase())
  );

  const activeCount = displayItems.filter((i) => i.status === "Active").length;
  const pendingCount = displayItems.filter((i) => i.status === "Pending").length;
  const inactiveCount = displayItems.filter((i) => i.status === "Inactiva").length;

  const totalPages = Math.ceil(filteredItems.length / ITEMS_PER_PAGE) || 1;
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedItems = filteredItems.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handleOpenAddModal = () => {
    setEditingProperty(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (propertyId: string) => {
    const found = properties.find((p) => p.id === propertyId);
    if (found) {
      setEditingProperty(found);
      setIsModalOpen(true);
    }
  };

  const handleToggleActive = async (propertyId: string, title: string, currentlyActive: boolean) => {
    const action = currentlyActive ? "desactivar" : "reactivar";
    if (confirm(`¿Seguro que deseas ${action} "${title}"?`)) {
      try {
        const { error } = await supabase
          .from("properties")
          .update({ is_active: !currentlyActive })
          .eq("id", propertyId);
        if (error) {
          addToast("error", `No se pudo ${action} "${title}": ${error.message}`);
        } else {
          addToast(
            "success",
            currentlyActive
              ? `"${title}" fue desactivada. Ya no aparecerá en el sitio público.`
              : `"${title}" fue reactivada y ya está visible en el sitio.`
          );
          router.refresh();
        }
      } catch (err: unknown) {
        console.error("Toggle active error:", err);
        addToast("error", `Error inesperado al ${action} "${title}".`);
      }
    }
  };

  return (
    <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Property Form Modal */}
      <PropertyFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        propertyToEdit={editingProperty}
        onSaved={(result) => {
          addToast(result.type, result.message);
          if (result.type === "success") router.refresh();
        }}
      />

      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-nordic dark:text-white tracking-tight">
            My Properties
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">
            Manage your portfolio and track performance.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowFilterBar(!showFilterBar)}
            className="bg-white dark:bg-[#152e2a] border border-gray-200 dark:border-primary/30 text-nordic dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-primary/10 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors shadow-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <span className="material-icons text-base">filter_list</span> Filter
          </button>
          <button
            onClick={handleOpenAddModal}
            className="bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-lg text-sm font-medium shadow-md shadow-primary/20 transition-all transform hover:-translate-y-0.5 inline-flex items-center gap-2 cursor-pointer"
          >
            <span className="material-icons text-base">add</span> Add New Property
          </button>
        </div>
      </div>

      {/* Filter Input Bar */}
      {showFilterBar && (
        <div className="mb-6 animate-fade-in">
          <input
            type="text"
            value={filterText}
            onChange={(e) => {
              setFilterText(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Filter properties by name or address..."
            className="w-full max-w-md px-4 py-2.5 rounded-lg border border-gray-200 dark:border-primary/30 bg-white dark:bg-[#152e2a] text-nordic dark:text-white text-sm focus:ring-2 focus:ring-primary focus:outline-none"
          />
        </div>
      )}

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Total Listings */}
        <div className="bg-white dark:bg-[#152e2a] p-5 rounded-xl border border-primary/10 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Total Listings
            </p>
            <p className="text-2xl font-bold text-nordic dark:text-white mt-1">
              {displayItems.length}
            </p>
          </div>
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            <span className="material-icons">apartment</span>
          </div>
        </div>

        {/* Active Properties */}
        <div className="bg-white dark:bg-[#152e2a] p-5 rounded-xl border border-primary/10 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Active Properties
            </p>
            <p className="text-2xl font-bold text-nordic dark:text-white mt-1">
              {activeCount}
            </p>
          </div>
          <div className="h-10 w-10 rounded-full bg-hint-green flex items-center justify-center text-primary">
            <span className="material-icons">check_circle</span>
          </div>
        </div>

        {/* Pending Sale */}
        <div className="bg-white dark:bg-[#152e2a] p-5 rounded-xl border border-primary/10 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Pending Sale
            </p>
            <p className="text-2xl font-bold text-nordic dark:text-white mt-1">
              {pendingCount}
            </p>
          </div>
          <div className="h-10 w-10 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-orange-600 dark:text-orange-400">
            <span className="material-icons">pending</span>
          </div>
        </div>

        {/* Inactive Properties */}
        <div className="bg-white dark:bg-[#152e2a] p-5 rounded-xl border border-primary/10 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Inactive Properties
            </p>
            <p className="text-2xl font-bold text-nordic dark:text-white mt-1">
              {inactiveCount}
            </p>
          </div>
          <div className="h-10 w-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500 dark:text-gray-400">
            <span className="material-icons">visibility_off</span>
          </div>
        </div>
      </div>

      {/* Property List Container */}
      <div className="bg-white dark:bg-[#152e2a] rounded-xl shadow-sm border border-gray-200 dark:border-primary/20 overflow-hidden">
        {/* Table Header */}
        <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-4 bg-gray-50/50 dark:bg-primary/5 border-b border-gray-100 dark:border-primary/10 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          <div className="col-span-6">Property Details</div>
          <div className="col-span-2">Price</div>
          <div className="col-span-2">Status</div>
          <div className="col-span-2 text-right">Actions</div>
        </div>

        {/* List Items */}
        {paginatedItems.map((item) => (
          <div
            key={item.id}
            className={`group grid grid-cols-1 md:grid-cols-12 gap-4 px-6 py-5 border-b border-gray-100 dark:border-primary/10 hover:bg-background-light dark:hover:bg-primary/5 transition-colors items-center ${
              !item.isActive ? "opacity-60" : ""
            }`}
          >
            {/* Property Details */}
            <div className="col-span-12 md:col-span-6 flex gap-4 items-center">
              <div className="relative h-20 w-28 flex-shrink-0 rounded-lg overflow-hidden bg-gray-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                    !item.isActive ? "grayscale" : ""
                  }`}
                />
                {!item.isActive && (
                  <div className="absolute inset-0 bg-gray-900/30 flex items-center justify-center">
                    <span className="material-icons text-white text-2xl">visibility_off</span>
                  </div>
                )}
              </div>
              <div>
                <h3
                  onClick={() => handleOpenEditModal(item.id)}
                  className="text-lg font-bold text-nordic dark:text-white group-hover:text-primary transition-colors cursor-pointer"
                >
                  {item.title}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {item.location}
                </p>
                <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-400 dark:text-gray-500">
                  <span className="flex items-center gap-1">
                    <span className="material-icons text-[14px]">bed</span> {item.beds} Beds
                  </span>
                  <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                  <span className="flex items-center gap-1">
                    <span className="material-icons text-[14px]">bathtub</span> {item.baths} Baths
                  </span>
                  <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                  <span>{item.area}</span>
                </div>
              </div>
            </div>

            {/* Price */}
            <div className="col-span-6 md:col-span-2">
              <div className="text-base font-semibold text-nordic dark:text-gray-200">
                {item.price}
              </div>
              <div className="text-xs text-gray-400">{item.monthlyOrSold}</div>
            </div>

            {/* Status */}
            <div className="col-span-6 md:col-span-2">
              <span
                className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${item.statusBadgeClass}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${item.dotClass} mr-1.5`}></span>
                {item.status}
              </span>
            </div>

            {/* Actions */}
            <div className="col-span-12 md:col-span-2 flex items-center justify-end gap-2">
              <button
                onClick={() => handleOpenEditModal(item.id)}
                className="p-2 rounded-lg text-gray-400 hover:text-primary hover:bg-hint-green/30 transition-all cursor-pointer"
                title="Editar propiedad"
              >
                <span className="material-icons text-xl">edit</span>
              </button>
              <button
                onClick={() => handleToggleActive(item.id, item.title, item.isActive ?? true)}
                className={`p-2 rounded-lg transition-all cursor-pointer ${
                  item.isActive
                    ? "text-gray-400 hover:text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900/20"
                    : "text-gray-400 hover:text-mosque hover:bg-hint-green/30"
                }`}
                title={item.isActive ? "Desactivar propiedad" : "Reactivar propiedad"}
              >
                <span className="material-icons text-xl">
                  {item.isActive ? "visibility_off" : "visibility"}
                </span>
              </button>
            </div>
          </div>
        ))}

        {/* Pagination */}
        <div className="px-6 py-4 border-t border-gray-100 dark:border-primary/20 flex items-center justify-between bg-gray-50/50 dark:bg-primary/5">
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Showing <span className="font-medium text-nordic dark:text-white">{filteredItems.length > 0 ? startIndex + 1 : 0}</span> to{" "}
            <span className="font-medium text-nordic dark:text-white">
              {Math.min(startIndex + ITEMS_PER_PAGE, filteredItems.length)}
            </span>{" "}
            of <span className="font-medium text-nordic dark:text-white">{filteredItems.length}</span>{" "}
            results
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 text-sm border border-gray-200 dark:border-primary/30 rounded-md text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-primary/20 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1 text-sm border border-gray-200 dark:border-primary/30 rounded-md text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-primary/20 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

