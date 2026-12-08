import { SITE } from "@/lib/seo";
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: `${SITE.name} · ${SITE.tagline}`,
        short_name: SITE.name,
        description: SITE.description,
        start_url: "/",
        scope: "/",
        display: "standalone",
        orientation: "any",
        background_color: SITE.themeColor,
        theme_color: SITE.themeColor,
        categories: ["games", "entertainment"],
        icons: [
            { src: "/icon.png", sizes: "512x512", type: "image/png", purpose: "any" },
            { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
        ],
    };
}
