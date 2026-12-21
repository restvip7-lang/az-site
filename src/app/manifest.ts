import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AZPO Estate — недвижимость в Турции",
    short_name: "AZPO Estate",
    start_url: "/ru/",
    display: "standalone",
    background_color: "#edf4fc",
    theme_color: "#2e5a90",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
