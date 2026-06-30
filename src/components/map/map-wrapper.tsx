"use client"

import dynamic from "next/dynamic"

export const MapComponent = dynamic(
  () => import("./map-component"),
  { 
    ssr: false,
    loading: () => (
      <div className="flex h-[600px] w-full items-center justify-center border border-neutral-900 rounded-3xl bg-neutral-950 text-neutral-400">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <span className="text-xs font-semibold">Initializing Hyperlocal Map Engine...</span>
        </div>
      </div>
    )
  }
)

export default MapComponent
