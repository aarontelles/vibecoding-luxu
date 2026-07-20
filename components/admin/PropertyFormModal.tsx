"use client";

import { useState, useEffect, ChangeEvent, FormEvent } from "react";
import dynamic from "next/dynamic";
import { supabase } from "@/lib/supabase";
import type { Property } from "@/lib/properties";
import { useRouter } from "next/navigation";

// Dynamic import so Leaflet (browser-only) never runs on the server
const PropertyMap = dynamic(() => import("@/components/PropertyMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-hint-green/10 animate-pulse rounded-lg flex items-center justify-center">
      <span className="material-icons text-mosque/40 text-3xl">map</span>
    </div>
  ),
});

interface PropertyFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  propertyToEdit?: Property | null;
  onSaved?: (result: { type: "success" | "error"; message: string }) => void;
}

const COMMON_AMENITIES = [
  "Swimming Pool",
  "Garden",
  "Air Conditioning",
  "Smart Home",
  "Security System",
  "Ocean View",
  "Gym",
  "Balcony",
  "Fireplace",
  "Elevator",
];

export default function PropertyFormModal({
  isOpen,
  onClose,
  propertyToEdit,
  onSaved,
}: PropertyFormModalProps) {
  const router = useRouter();
  const isEditMode = !!propertyToEdit;

  // Form State
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState<number | "">("");
  const [priceSuffix, setPriceSuffix] = useState("");
  const [listingType, setListingType] = useState<"sale" | "rent">("sale");
  const [status, setStatus] = useState<"for-sale" | "for-rent" | "sold">("for-sale");
  const [propertyType, setPropertyType] = useState<
    "house" | "apartment" | "villa" | "penthouse"
  >("apartment");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [lat, setLat] = useState<number | "">(37.4419);
  const [lng, setLng] = useState<number | "">(-122.143);
  const [area, setArea] = useState("");
  const [yearBuilt, setYearBuilt] = useState<number | "">("");
  const [beds, setBeds] = useState(3);
  const [baths, setBaths] = useState(2);
  const [parking, setParking] = useState(1);
  const [tag, setTag] = useState("");
  const [tagColor, setTagColor] = useState<"nordic-dark" | "mosque" | "white">("mosque");
  const [isFeatured, setIsFeatured] = useState(false);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(["Garden"]);

  // Images state
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Submitting state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Load existing property data on edit mode change
  useEffect(() => {
    if (propertyToEdit) {
      setTitle(propertyToEdit.title || "");
      setPrice(propertyToEdit.price || "");
      setPriceSuffix(propertyToEdit.priceSuffix || "");
      setListingType(propertyToEdit.listingType === "rent" ? "rent" : "sale");
      setStatus(
        propertyToEdit.listingType === "rent"
          ? "for-rent"
          : propertyToEdit.tag === "Sold"
          ? "sold"
          : "for-sale"
      );
      setPropertyType(propertyToEdit.propertyType || "apartment");
      setDescription(propertyToEdit.description || "");
      setLocation(propertyToEdit.location || "");
      setLat(propertyToEdit.lat ?? 37.4419);
      setLng(propertyToEdit.lng ?? -122.143);
      setArea(propertyToEdit.area || "");
      setYearBuilt(propertyToEdit.yearBuilt || "");
      setBeds(propertyToEdit.beds ?? 3);
      setBaths(propertyToEdit.baths ?? 2);
      setParking(propertyToEdit.parking ?? 1);
      setTag(propertyToEdit.tag || "");
      setTagColor(propertyToEdit.tagColor || "mosque");
      setIsFeatured(propertyToEdit.isFeatured ?? false);
      setSelectedAmenities(propertyToEdit.amenities || ["Garden"]);
      setImageUrls(
        propertyToEdit.images && propertyToEdit.images.length > 0
          ? propertyToEdit.images
          : propertyToEdit.imageUrl
          ? [propertyToEdit.imageUrl]
          : []
      );
    } else {
      // Reset form
      setTitle("");
      setPrice("");
      setPriceSuffix("");
      setListingType("sale");
      setStatus("for-sale");
      setPropertyType("apartment");
      setDescription("");
      setLocation("");
      setLat(37.4419);
      setLng(-122.143);
      setArea("");
      setYearBuilt("");
      setBeds(3);
      setBaths(2);
      setParking(1);
      setTag("");
      setTagColor("mosque");
      setIsFeatured(false);
      setSelectedAmenities(["Garden"]);
      setImageUrls([]);
    }
    setFormError(null);
    setUploadError(null);
  }, [propertyToEdit, isOpen]);

  if (!isOpen) return null;

  // Toggle Amenity Checkbox
  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
  };

  // Upload image files to Supabase Storage bucket 'properties'
  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    setUploadError(null);

    const newUrls: string[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const fileExt = file.name.split(".").pop() || "jpg";
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
        const filePath = `listings/${fileName}`;

        const { error: uploadErr } = await supabase.storage
          .from("properties")
          .upload(filePath, file, { cacheControl: "3600", upsert: true });

        if (uploadErr) {
          console.error("Storage upload error:", uploadErr);
          throw uploadErr;
        }

        const { data: publicUrlData } = supabase.storage
          .from("properties")
          .getPublicUrl(filePath);

        if (publicUrlData?.publicUrl) {
          newUrls.push(publicUrlData.publicUrl);
        }
      }

      setImageUrls((prev) => [...prev, ...newUrls]);
    } catch (err: unknown) {
      console.error("Image upload failed:", err);
      setUploadError(
        err instanceof Error ? err.message : "Failed to upload image. Please try again."
      );
    } finally {
      setIsUploading(false);
      // Reset input value
      e.target.value = "";
    }
  };

  // Delete image from local state
  const handleRemoveImage = (indexToRemove: number) => {
    setImageUrls((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  // Set image as main thumbnail (move to front of array)
  const handleSetMainImage = (indexToMain: number) => {
    setImageUrls((prev) => {
      const selected = prev[indexToMain];
      const rest = prev.filter((_, idx) => idx !== indexToMain);
      return [selected, ...rest];
    });
  };

  // Submit Handler
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      setFormError("Property Title is required.");
      return;
    }

    if (!price || Number(price) <= 0) {
      setFormError("Please provide a valid price.");
      return;
    }

    if (!location.trim()) {
      setFormError("Address/Location is required.");
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    try {
      const mainImageUrl =
        imageUrls.length > 0
          ? imageUrls[0]
          : "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=800";

      const generatedSlug =
        title
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)+/g, "") + `-${Date.now().toString().slice(-4)}`;

      const propertyPayload = {
        title: title.trim(),
        price: Number(price),
        price_suffix: priceSuffix.trim() || null,
        listing_type: status === "for-rent" ? "rent" : listingType,
        property_type: propertyType,
        description: description.trim() || null,
        location: location.trim(),
        lat: lat !== "" ? Number(lat) : 37.4419,
        lng: lng !== "" ? Number(lng) : -122.143,
        area: area.trim() || "0 sqft",
        year_built: yearBuilt !== "" ? Number(yearBuilt) : null,
        beds: Number(beds),
        baths: Number(baths),
        parking: Number(parking),
        tag: tag.trim() || (status === "sold" ? "Sold" : null),
        tag_color: tagColor,
        is_featured: isFeatured,
        amenities: selectedAmenities,
        image_url: mainImageUrl,
        images: imageUrls.length > 0 ? imageUrls : [mainImageUrl],
      };

      if (isEditMode && propertyToEdit) {
        // UPDATE
        const { error: updateErr } = await supabase
          .from("properties")
          .update(propertyPayload)
          .eq("id", propertyToEdit.id);

        if (updateErr) {
          console.error("Supabase update error:", JSON.stringify(updateErr, null, 2));
          throw updateErr;
        }
      } else {
        // INSERT
        const { error: insertErr } = await supabase.from("properties").insert([
          {
            ...propertyPayload,
            slug: generatedSlug,
          },
        ]);

        if (insertErr) {
          console.error("Supabase insert error:", JSON.stringify(insertErr, null, 2));
          throw insertErr;
        }
      }

      router.refresh();
      if (onSaved)
        onSaved({
          type: "success",
          message: isEditMode
            ? `"${title.trim()}" fue actualizada correctamente.`
            : `"${title.trim()}" fue creada y publicada correctamente.`,
        });
      onClose();
    } catch (err: unknown) {
      // Supabase errors are plain objects with a `message` field, not Error instances
      console.error("Error saving property:", JSON.stringify(err, null, 2));
      const msg =
        err instanceof Error
          ? err.message
          : typeof err === "object" && err !== null && "message" in err
          ? String((err as Record<string, unknown>).message)
          : "No se pudo guardar la propiedad. Por favor intenta de nuevo.";
      setFormError(msg);
      if (onSaved) onSaved({ type: "error", message: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-nordic/50 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 md:p-6 animate-fade-in">
      <div className="max-w-7xl w-full bg-clear-day text-nordic rounded-2xl shadow-2xl overflow-hidden max-h-[94vh] flex flex-col my-auto border border-gray-200 dark:border-primary/20">
        {/* Header Bar */}
        <header className="px-6 py-5 bg-white border-b border-gray-200 flex flex-col md:flex-row md:items-center justify-between gap-4 flex-shrink-0">
          <div className="space-y-1">
            <nav aria-label="Breadcrumb" className="flex">
              <ol className="flex items-center space-x-2 text-xs text-gray-500 font-medium font-sf-pro">
                <li>
                  <a className="hover:text-mosque transition-colors" href="#">
                    Properties
                  </a>
                </li>
                <li>
                  <span className="material-icons text-xs text-gray-400">
                    chevron_right
                  </span>
                </li>
                <li aria-current="page" className="text-nordic font-semibold">
                  {isEditMode ? "Edit Property" : "Add New"}
                </li>
              </ol>
            </nav>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-nordic tracking-tight">
                {isEditMode ? `Edit Property` : "Add New Property"}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-nordic hover:bg-gray-50 transition-colors font-medium font-sf-pro text-sm cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="px-5 py-2 rounded-lg bg-mosque hover:bg-nordic text-white font-medium shadow-md hover:shadow-lg transition-all duration-200 flex items-center gap-2 font-sf-pro text-sm cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <span className="material-icons text-sm">save</span>
                  <span>{isEditMode ? "Update Property" : "Save Property"}</span>
                </>
              )}
            </button>
          </div>
        </header>

        {/* Modal Scrollable Content */}
        <div className="p-6 md:p-8 overflow-y-auto flex-grow space-y-8">
          {formError && (
            <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-medium font-sf-pro flex items-center justify-between">
              <span>{formError}</span>
              <button
                type="button"
                onClick={() => setFormError(null)}
                className="text-red-500 hover:text-red-800"
              >
                &times;
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
            {/* Left Column (8 cols) */}
            <div className="xl:col-span-8 space-y-8">
              {/* Basic Information */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-5 border-b border-hint-green/30 flex items-center gap-3 bg-gradient-to-r from-hint-green/10 to-transparent">
                  <div className="w-8 h-8 rounded-full bg-hint-green flex items-center justify-center text-nordic">
                    <span className="material-icons text-lg">info</span>
                  </div>
                  <h2 className="text-xl font-bold text-nordic">Basic Information</h2>
                </div>
                <div className="p-6 md:p-8 space-y-6">
                  <div>
                    <label
                      className="block text-sm font-medium text-nordic mb-1.5 font-sf-pro"
                      htmlFor="title"
                    >
                      Property Title <span className="text-red-500">*</span>
                    </label>
                    <input
                      className="w-full text-base px-4 py-2.5 rounded-md border border-gray-200 bg-white text-nordic placeholder-gray-400 focus:ring-1 focus:ring-mosque focus:border-mosque transition-all font-sf-pro"
                      id="title"
                      placeholder="e.g. Modern Penthouse with Ocean View"
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <label
                        className="block text-sm font-medium text-nordic mb-1.5 font-sf-pro"
                        htmlFor="price"
                      >
                        Price <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-sf-pro text-sm">
                          $
                        </span>
                        <input
                          className="w-full pl-7 pr-4 py-2.5 rounded-md border border-gray-200 bg-white text-nordic placeholder-gray-400 focus:ring-1 focus:ring-mosque focus:border-mosque transition-all text-base font-medium font-sf-pro"
                          id="price"
                          placeholder="0.00"
                          type="number"
                          value={price}
                          onChange={(e) =>
                            setPrice(e.target.value ? Number(e.target.value) : "")
                          }
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        className="block text-sm font-medium text-nordic mb-1.5 font-sf-pro"
                        htmlFor="status"
                      >
                        Status
                      </label>
                      <select
                        className="w-full px-4 py-2.5 rounded-md border border-gray-200 bg-white text-nordic focus:ring-1 focus:ring-mosque focus:border-mosque transition-all text-base font-sf-pro cursor-pointer"
                        id="status"
                        value={status}
                        onChange={(e) => {
                          const val = e.target.value as "for-sale" | "for-rent" | "sold";
                          setStatus(val);
                          setListingType(val === "for-rent" ? "rent" : "sale");
                        }}
                      >
                        <option value="for-sale">For Sale</option>
                        <option value="for-rent">For Rent</option>
                        <option value="sold">Sold</option>
                      </select>
                    </div>

                    <div>
                      <label
                        className="block text-sm font-medium text-nordic mb-1.5 font-sf-pro"
                        htmlFor="type"
                      >
                        Property Type
                      </label>
                      <select
                        className="w-full px-4 py-2.5 rounded-md border border-gray-200 bg-white text-nordic focus:ring-1 focus:ring-mosque focus:border-mosque transition-all text-base font-sf-pro cursor-pointer"
                        id="type"
                        value={propertyType}
                        onChange={(e) =>
                          setPropertyType(
                            e.target.value as "house" | "apartment" | "villa" | "penthouse"
                          )
                        }
                      >
                        <option value="apartment">Apartment</option>
                        <option value="house">House</option>
                        <option value="villa">Villa</option>
                        <option value="penthouse">Penthouse</option>
                      </select>
                    </div>
                  </div>

                  {/* Extra price suffix / tag option */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-gray-100">
                    <div>
                      <label
                        className="block text-xs font-medium text-gray-500 mb-1.5 font-sf-pro"
                        htmlFor="priceSuffix"
                      >
                        Price Suffix (Optional, e.g. /mo, /year)
                      </label>
                      <input
                        className="w-full px-4 py-2 rounded-md border border-gray-200 bg-white text-nordic text-sm font-sf-pro"
                        id="priceSuffix"
                        placeholder="e.g. /month"
                        type="text"
                        value={priceSuffix}
                        onChange={(e) => setPriceSuffix(e.target.value)}
                      />
                    </div>
                    <div>
                      <label
                        className="block text-xs font-medium text-gray-500 mb-1.5 font-sf-pro"
                        htmlFor="tag"
                      >
                        Custom Badge Tag (Optional)
                      </label>
                      <input
                        className="w-full px-4 py-2 rounded-md border border-gray-200 bg-white text-nordic text-sm font-sf-pro"
                        id="tag"
                        placeholder="e.g. Featured, Reduced, New"
                        type="text"
                        value={tag}
                        onChange={(e) => setTag(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-5 border-b border-hint-green/30 flex items-center gap-3 bg-gradient-to-r from-hint-green/10 to-transparent">
                  <div className="w-8 h-8 rounded-full bg-hint-green flex items-center justify-center text-nordic">
                    <span className="material-icons text-lg">description</span>
                  </div>
                  <h2 className="text-xl font-bold text-nordic">Description</h2>
                </div>
                <div className="p-6 md:p-8">
                  <div className="mb-3 flex gap-2 border-b border-gray-100 pb-2">
                    <button
                      type="button"
                      className="p-1.5 text-gray-400 hover:text-nordic hover:bg-gray-50 rounded transition-colors"
                      title="Bold"
                    >
                      <span className="material-icons text-lg">format_bold</span>
                    </button>
                    <button
                      type="button"
                      className="p-1.5 text-gray-400 hover:text-nordic hover:bg-gray-50 rounded transition-colors"
                      title="Italic"
                    >
                      <span className="material-icons text-lg">format_italic</span>
                    </button>
                    <button
                      type="button"
                      className="p-1.5 text-gray-400 hover:text-nordic hover:bg-gray-50 rounded transition-colors"
                      title="List"
                    >
                      <span className="material-icons text-lg">
                        format_list_bulleted
                      </span>
                    </button>
                  </div>
                  <textarea
                    className="w-full px-4 py-3 rounded-md border border-gray-200 bg-white text-nordic placeholder-gray-400 focus:ring-1 focus:ring-mosque focus:border-mosque transition-all text-base font-sf-pro leading-relaxed resize-y min-h-[160px]"
                    id="description"
                    placeholder="Describe the property features, neighborhood, and unique selling points..."
                    maxLength={2000}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  ></textarea>
                  <div className="mt-2 text-right text-xs text-gray-400 font-sf-pro">
                    {description.length} / 2000 characters
                  </div>
                </div>
              </div>

              {/* Gallery Uploader */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-5 border-b border-hint-green/30 flex justify-between items-center bg-gradient-to-r from-hint-green/10 to-transparent">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-hint-green flex items-center justify-center text-nordic">
                      <span className="material-icons text-lg">image</span>
                    </div>
                    <h2 className="text-xl font-bold text-nordic">Gallery</h2>
                  </div>
                  <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2.5 py-1 rounded font-sf-pro">
                    Supabase Bucket: properties
                  </span>
                </div>
                <div className="p-6 md:p-8">
                  {uploadError && (
                    <p className="mb-4 text-sm text-red-600 font-medium">
                      {uploadError}
                    </p>
                  )}

                  {/* Upload Dropzone */}
                  <div className="relative border-2 border-dashed border-gray-300 rounded-xl bg-gray-50/50 p-8 text-center hover:bg-hint-green/10 hover:border-mosque/40 transition-colors cursor-pointer group">
                    <input
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                      multiple
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={isUploading}
                    />
                    <div className="flex flex-col items-center justify-center space-y-3">
                      <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm text-mosque group-hover:scale-110 transition-transform duration-300">
                        {isUploading ? (
                          <span className="animate-spin h-6 w-6 border-2 border-mosque border-t-transparent rounded-full"></span>
                        ) : (
                          <span className="material-icons text-2xl">cloud_upload</span>
                        )}
                      </div>
                      <div className="space-y-1">
                        <p className="text-base font-medium text-nordic font-sf-pro">
                          {isUploading
                            ? "Uploading images to Supabase..."
                            : "Click or drag images here to upload"}
                        </p>
                        <p className="text-xs text-gray-400 font-sf-pro">
                          JPG, PNG, WEBP (Max 5MB each)
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Image Grid */}
                  {imageUrls.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
                      {imageUrls.map((url, idx) => (
                        <div
                          key={url + idx}
                          className="aspect-square rounded-lg overflow-hidden relative group shadow-sm border border-gray-200"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            alt={`Property gallery ${idx + 1}`}
                            className="w-full h-full object-cover"
                            src={url}
                          />
                          <div className="absolute inset-0 bg-nordic/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 backdrop-blur-[2px]">
                            <button
                              className="w-8 h-8 rounded-full bg-white text-red-500 hover:bg-red-50 flex items-center justify-center transition-colors cursor-pointer"
                              type="button"
                              title="Delete Image"
                              onClick={() => handleRemoveImage(idx)}
                            >
                              <span className="material-icons text-sm">delete</span>
                            </button>
                            {idx !== 0 && (
                              <button
                                className="w-8 h-8 rounded-full bg-white text-nordic hover:bg-gray-50 flex items-center justify-center transition-colors cursor-pointer"
                                type="button"
                                title="Set as Main Image"
                                onClick={() => handleSetMainImage(idx)}
                              >
                                <span className="material-icons text-sm">star</span>
                              </button>
                            )}
                          </div>
                          {idx === 0 && (
                            <span className="absolute top-2 left-2 bg-mosque text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm font-sf-pro uppercase tracking-wider">
                              Main
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column (4 cols) */}
            <div className="xl:col-span-4 space-y-8">
              {/* Location */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-hint-green/30 flex items-center gap-3 bg-gradient-to-r from-hint-green/10 to-transparent">
                  <div className="w-8 h-8 rounded-full bg-hint-green flex items-center justify-center text-nordic">
                    <span className="material-icons text-lg">place</span>
                  </div>
                  <h2 className="text-lg font-bold text-nordic">Location</h2>
                </div>
                <div className="p-6 space-y-4">
                  <div>
                    <label
                      className="block text-sm font-medium text-nordic mb-1.5 font-sf-pro"
                      htmlFor="location"
                    >
                      Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      className="w-full px-4 py-2.5 rounded-md border border-gray-200 bg-white text-nordic placeholder-gray-400 focus:ring-1 focus:ring-mosque focus:border-mosque transition-all text-sm font-sf-pro"
                      id="location"
                      placeholder="Street Address, City, Zip"
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-3 bg-hint-green/10 rounded-lg p-4 border border-hint-green/30">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="material-icons text-mosque text-base">my_location</span>
                      <span className="text-xs font-semibold text-nordic font-sf-pro uppercase tracking-wider">
                        Coordenadas GPS
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label
                          className="text-xs font-medium text-gray-600 block mb-1 font-sf-pro"
                          htmlFor="lat"
                        >
                          Latitud
                        </label>
                        <input
                          id="lat"
                          type="number"
                          step="any"
                          placeholder="ej. 37.4419"
                          className="w-full px-3 py-2 text-sm rounded-md border border-gray-200 bg-white text-nordic font-sf-pro focus:ring-1 focus:ring-mosque focus:border-mosque transition-all"
                          value={lat}
                          onChange={(e) =>
                            setLat(e.target.value ? Number(e.target.value) : "")
                          }
                        />
                      </div>
                      <div>
                        <label
                          className="text-xs font-medium text-gray-600 block mb-1 font-sf-pro"
                          htmlFor="lng"
                        >
                          Longitud
                        </label>
                        <input
                          id="lng"
                          type="number"
                          step="any"
                          placeholder="ej. -122.143"
                          className="w-full px-3 py-2 text-sm rounded-md border border-gray-200 bg-white text-nordic font-sf-pro focus:ring-1 focus:ring-mosque focus:border-mosque transition-all"
                          value={lng}
                          onChange={(e) =>
                            setLng(e.target.value ? Number(e.target.value) : "")
                          }
                        />
                      </div>
                    </div>
                    <p className="text-[11px] text-gray-400 font-sf-pro leading-relaxed">
                      <span className="material-icons text-[11px] align-middle mr-0.5">info</span>
                      Usa coordenadas decimales (DD). Puedes obtenerlas en Google Maps → clic derecho sobre el punto.
                    </p>
                  </div>


                  {/* Live Leaflet map — shown only when valid lat + lng are set */}
                  <div className="relative h-48 w-full rounded-lg overflow-hidden border border-gray-200 shadow-sm">
                    {typeof lat === "number" && typeof lng === "number" ? (
                      <PropertyMap
                        lat={lat}
                        lng={lng}
                        title={title || "Ubicación de la propiedad"}
                      />
                    ) : (
                      <div className="w-full h-full bg-hint-green/10 flex flex-col items-center justify-center gap-2 text-gray-400">
                        <span className="material-icons text-3xl text-mosque/40">pin_drop</span>
                        <p className="text-xs font-sf-pro text-center px-4">
                          Ingresa latitud y longitud para previsualizar la ubicación en el mapa
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Details & Features */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-hint-green/30 flex items-center gap-3 bg-gradient-to-r from-hint-green/10 to-transparent">
                  <div className="w-8 h-8 rounded-full bg-hint-green flex items-center justify-center text-nordic">
                    <span className="material-icons text-lg">straighten</span>
                  </div>
                  <h2 className="text-lg font-bold text-nordic">Details</h2>
                </div>
                <div className="p-6 space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="group">
                      <label
                        className="text-xs text-gray-500 font-medium font-sf-pro mb-1 block"
                        htmlFor="area"
                      >
                        Area (e.g. 2,450 sqft)
                      </label>
                      <input
                        className="w-full text-left px-3 py-2 rounded border border-gray-200 bg-gray-50 text-nordic focus:bg-white focus:ring-1 focus:ring-mosque focus:border-mosque transition-all font-sf-pro text-sm"
                        id="area"
                        placeholder="2,450 sqft"
                        type="text"
                        value={area}
                        onChange={(e) => setArea(e.target.value)}
                      />
                    </div>
                    <div className="group">
                      <label
                        className="text-xs text-gray-500 font-medium font-sf-pro mb-1 block"
                        htmlFor="year"
                      >
                        Year Built
                      </label>
                      <input
                        className="w-full text-left px-3 py-2 rounded border border-gray-200 bg-gray-50 text-nordic focus:bg-white focus:ring-1 focus:ring-mosque focus:border-mosque transition-all font-sf-pro text-sm"
                        id="year"
                        placeholder="2022"
                        type="number"
                        value={yearBuilt}
                        onChange={(e) =>
                          setYearBuilt(e.target.value ? Number(e.target.value) : "")
                        }
                      />
                    </div>
                  </div>

                  <hr className="border-gray-100" />

                  {/* Counters */}
                  <div className="space-y-4">
                    {/* Bedrooms */}
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium text-nordic font-sf-pro flex items-center gap-2">
                        <span className="material-icons text-gray-400 text-sm">
                          bed
                        </span>{" "}
                        Bedrooms
                      </label>
                      <div className="flex items-center border border-gray-200 rounded-md overflow-hidden bg-white shadow-sm">
                        <button
                          className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 text-gray-600 transition-colors border-r border-gray-100 cursor-pointer"
                          type="button"
                          onClick={() => setBeds((b) => Math.max(0, b - 1))}
                        >
                          -
                        </button>
                        <span className="w-10 text-center text-nordic p-0 text-sm font-medium font-sf-pro">
                          {beds}
                        </span>
                        <button
                          className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 text-gray-600 transition-colors border-l border-gray-100 cursor-pointer"
                          type="button"
                          onClick={() => setBeds((b) => b + 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Bathrooms */}
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium text-nordic font-sf-pro flex items-center gap-2">
                        <span className="material-icons text-gray-400 text-sm">
                          shower
                        </span>{" "}
                        Bathrooms
                      </label>
                      <div className="flex items-center border border-gray-200 rounded-md overflow-hidden bg-white shadow-sm">
                        <button
                          className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 text-gray-600 transition-colors border-r border-gray-100 cursor-pointer"
                          type="button"
                          onClick={() => setBaths((b) => Math.max(0, b - 1))}
                        >
                          -
                        </button>
                        <span className="w-10 text-center text-nordic p-0 text-sm font-medium font-sf-pro">
                          {baths}
                        </span>
                        <button
                          className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 text-gray-600 transition-colors border-l border-gray-100 cursor-pointer"
                          type="button"
                          onClick={() => setBaths((b) => b + 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Parking */}
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium text-nordic font-sf-pro flex items-center gap-2">
                        <span className="material-icons text-gray-400 text-sm">
                          directions_car
                        </span>{" "}
                        Parking
                      </label>
                      <div className="flex items-center border border-gray-200 rounded-md overflow-hidden bg-white shadow-sm">
                        <button
                          className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 text-gray-600 transition-colors border-r border-gray-100 cursor-pointer"
                          type="button"
                          onClick={() => setParking((p) => Math.max(0, p - 1))}
                        >
                          -
                        </button>
                        <span className="w-10 text-center text-nordic p-0 text-sm font-medium font-sf-pro">
                          {parking}
                        </span>
                        <button
                          className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 text-gray-600 transition-colors border-l border-gray-100 cursor-pointer"
                          type="button"
                          onClick={() => setParking((p) => p + 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  <hr className="border-gray-100" />

                  {/* Featured & Amenities */}
                  <div>
                    <label className="flex items-center gap-2.5 cursor-pointer mb-4">
                      <input
                        type="checkbox"
                        checked={isFeatured}
                        onChange={(e) => setIsFeatured(e.target.checked)}
                        className="w-4 h-4 text-mosque border-gray-300 rounded focus:ring-mosque cursor-pointer"
                      />
                      <span className="text-sm font-bold text-nordic font-sf-pro">
                        Mark as Featured Property
                      </span>
                    </label>

                    <h3 className="text-xs font-bold text-nordic mb-3 font-sf-pro uppercase tracking-wider text-gray-500">
                      Amenities
                    </h3>
                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {COMMON_AMENITIES.map((amenity) => (
                        <label
                          key={amenity}
                          className="flex items-center gap-2.5 cursor-pointer group"
                        >
                          <input
                            type="checkbox"
                            checked={selectedAmenities.includes(amenity)}
                            onChange={() => toggleAmenity(amenity)}
                            className="w-4 h-4 text-mosque border-gray-300 rounded focus:ring-mosque cursor-pointer"
                          />
                          <span className="text-sm text-gray-700 font-sf-pro group-hover:text-nordic transition-colors">
                            {amenity}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
