"use client";

import dynamic from "next/dynamic";

const PropertyMap = dynamic(() => import("./PropertyMap"), { 
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-slate-100 animate-pulse rounded-lg flex items-center justify-center">
      <span className="material-icons text-slate-300 text-3xl">map</span>
    </div>
  ),
});

export default PropertyMap;
