import type { MetadataRoute } from "next";

/** Lets phones install InOut to the home screen. Colours match app/globals.css. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "InOut",
    short_name: "InOut",
    description: "Document your move-in and move-out to protect your security deposit.",
    start_url: "/homes",
    display: "standalone",
    background_color: "#EFECEA",
    theme_color: "#FAF7F4",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
