import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "FundenFlo — The Right Funding, At The Right Time",
    short_name: "FundenFlo",
    description: "Get loan-ready, match with the right lenders and track every application in one place.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0a192f",
    theme_color: "#0a192f",
    categories: ["finance", "business", "productivity"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  }
}
