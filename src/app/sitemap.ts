import type { MetadataRoute } from "next";
import { SITE, INDEXED_ROUTES, absoluteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
    return INDEXED_ROUTES.map(({ path, priority, changeFrequency }) => ({
        url: absoluteUrl(path),
        changeFrequency,
        priority,
        images: path === "/" ? [absoluteUrl(SITE.image.url)] : undefined,
    }));
}
