import Image from "next/image";
import { cn } from "@/lib/utils";
import { BotIcon } from "lucide-react";
import type { ReactNode, CSSProperties } from "react";
import { assetUrl, isStaticAssetUrl } from "@/lib/asset-url";

type PlayerAvatarProps = {
    name: string;
    image: string | null | undefined;
    size: number;
    isBot?: boolean;
    className?: string;
    fallbackClassName?: string;
    fallbackStyle?: CSSProperties;
    fallback?: ReactNode;
    initials?: 1 | 2;
};

const skipOptimizer = (src: string) =>
    src.startsWith("/api/") ||
    src.startsWith("data:") ||
    src.startsWith("blob:") ||
    isStaticAssetUrl(src);

export function initialsOf(name: string, letters: 1 | 2 = 1) {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    const [first = "", second = ""] = parts;
    if (!first) return "?";
    if (letters === 1) return first.slice(0, 1).toUpperCase();
    return (second ? `${first[0]}${second[0]}` : first.slice(0, 2)).toUpperCase();
}

export function PlayerAvatar({
    name,
    image,
    size,
    isBot = false,
    className,
    fallbackClassName,
    fallbackStyle,
    fallback,
    initials = 1,
}: PlayerAvatarProps) {
    if (image) {
        const src = assetUrl(image);
        return (
            <Image
                src={src}
                alt=""
                width={size}
                height={size}
                unoptimized={skipOptimizer(src)}
                className={cn("shrink-0 rounded-full object-cover", className)}
            />
        );
    }
    return (
        <span
            aria-hidden="true"
            style={fallbackStyle}
            className={cn(
                "grid shrink-0 place-items-center rounded-full font-semibold",
                fallbackClassName,
                className
            )}
        >
            {fallback ?? (isBot ? <BotIcon className="size-1/2" /> : initialsOf(name, initials))}
        </span>
    );
}
