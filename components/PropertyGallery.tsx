"use client";

import { useState } from "react";
import Image from "next/image";

interface PropertyGalleryProps {
  images: string[];
  title: string;
  tag?: string | null;
  tagColor?: "nordic-dark" | "mosque" | "white" | null;
}

export default function PropertyGallery({
  images,
  title,
  tag,
  tagColor,
}: PropertyGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const mainImage = images[activeIndex];

  return (
    <div className="space-y-4">
      {/* Main Image */}
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl shadow-sm group">
        <Image
          key={mainImage}
          alt={title}
          className="w-full h-full object-cover transition-all duration-500 group-hover:scale-105 animate-fade-in"
          src={mainImage}
          fill
          priority={activeIndex === 0}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 66vw, 800px"
        />

        {/* Tag badge */}
        <div className="absolute top-4 left-4 flex gap-2">
          {tag && (
            <span
              className={`text-xs font-medium px-3 py-1.5 rounded-full uppercase tracking-wider shadow-sm ${
                tagColor === "mosque"
                  ? "bg-mosque text-white"
                  : tagColor === "white"
                  ? "bg-white/90 text-nordic-dark"
                  : "bg-nordic-dark text-white"
              }`}
            >
              {tag}
            </span>
          )}
        </div>

        {/* Arrow navigation */}
        {images.length > 1 && (
          <>
            <button
              aria-label="Previous image"
              onClick={() =>
                setActiveIndex((i) => (i - 1 + images.length) % images.length)
              }
              className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-nordic-dark w-9 h-9 rounded-full shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 hover:scale-110"
            >
              <span className="material-icons text-lg leading-none">
                chevron_left
              </span>
            </button>
            <button
              aria-label="Next image"
              onClick={() =>
                setActiveIndex((i) => (i + 1) % images.length)
              }
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-nordic-dark w-9 h-9 rounded-full shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 hover:scale-110"
            >
              <span className="material-icons text-lg leading-none">
                chevron_right
              </span>
            </button>
          </>
        )}

        {/* Image counter */}
        {images.length > 1 && (
          <div className="absolute bottom-4 right-4 bg-black/50 text-white text-xs font-medium px-3 py-1.5 rounded-full backdrop-blur-sm">
            {activeIndex + 1} / {images.length}
          </div>
        )}
      </div>

      {/* Thumbnail strip */}
      {images.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-1 snap-x">
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setActiveIndex(idx)}
              aria-label={`View image ${idx + 1}`}
              className={`flex-none w-24 sm:w-28 aspect-[4/3] rounded-lg overflow-hidden snap-start transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-mosque ${
                idx === activeIndex
                  ? "ring-2 ring-mosque ring-offset-2 ring-offset-white opacity-100 scale-[1.03]"
                  : "opacity-55 hover:opacity-90 hover:scale-[1.02]"
              }`}
            >
              <div className="relative w-full h-full">
                <Image
                  alt={`${title} — image ${idx + 1}`}
                  className="object-cover"
                  src={img}
                  fill
                  sizes="112px"
                  loading={idx === 0 ? "eager" : "lazy"}
                />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
