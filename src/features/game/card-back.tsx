import { cn } from "@/lib/utils";
import { AssetImage } from "@/components/asset-image";

export function CardBack({ className }: { className?: string }) {
    return (
        <span
            aria-hidden="true"
            className={cn(
                "relative grid aspect-[280/430] w-14 shrink-0 place-items-center overflow-hidden rounded-md border border-gold/50 bg-[radial-gradient(circle_at_50%_40%,#1d3b2c,#0a1510_75%)] shadow-[0_6px_14px_rgb(0_0_0/55%)] tall:w-16",
                className
            )}
        >
            <span className="absolute inset-1 rounded-[0.3rem] border border-gold/25 bg-[repeating-linear-gradient(45deg,rgb(232_182_90/7%)_0_6px,transparent_6px_12px)]" />
            <AssetImage
                src="/brand/logo-mark.png"
                alt=""
                width={64}
                height={64}
                className="relative size-7 opacity-90 drop-shadow-[0_2px_6px_rgb(0_0_0/60%)]"
            />
        </span>
    );
}
