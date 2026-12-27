import type { MetadataRoute } from "next";
import { splitDomains } from "@/lib/domains";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AZPO Estate — недвижимость в Турции",
    short_name: "AZPO Estate",
    // With azpo.com the root picks the language of the domain the app was installed from.
    start_url: splitDomains() ? "/" : "/ru/",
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
