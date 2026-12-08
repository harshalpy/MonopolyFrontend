import Image, { type ImageProps } from "next/image";
import { assetUrl, isStaticAssetUrl } from "@/lib/asset-url";

type AssetImageProps = Omit<ImageProps, "src"> & {
    // Public path or already-resolved URL from assetUrl().
    src: string;
};

/** next/image for shipped art: CDN URLs stay unoptimized so they match preload(). */
export function AssetImage({ src, unoptimized, alt = "", ...props }: AssetImageProps) {
    const resolved = assetUrl(src);
    return (
        <Image
            {...props}
            alt={alt}
            src={resolved}
            unoptimized={unoptimized || isStaticAssetUrl(resolved)}
        />
    );
}
