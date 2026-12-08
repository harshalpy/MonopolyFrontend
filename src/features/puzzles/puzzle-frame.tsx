import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import { AssetImage } from "@/components/asset-image";

type PuzzleFrameProps = {
    intro: ReactNode;
    aside?: ReactNode;
    wide?: boolean;
    art?: string;
    fit?: boolean;
    children: ReactNode;
};

export function PuzzleFrame({
    intro,
    aside,
    wide = false,
    art,
    fit = false,
    children,
}: PuzzleFrameProps) {
    return (
        <main
            className={cn(
                "relative isolate grid flex-1 content-start gap-8 overflow-hidden px-5 py-10 sm:px-8 lg:py-14",
                fit && "lg:gap-5 lg:py-6"
            )}
        >
            <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_55%_at_50%_0%,rgb(232_182_90/14%),transparent_70%)]"
            />
            {art ? (
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 right-0 -z-10 h-[34rem] w-full max-w-3xl opacity-55 [mask-composite:intersect] [mask-image:linear-gradient(to_left,black_45%,transparent),linear-gradient(to_bottom,black_40%,transparent)]"
                >
                    <AssetImage
                        src={art}
                        alt=""
                        fill
                        priority
                        sizes="48rem"
                        className="object-cover object-[70%_15%]"
                    />
                </div>
            ) : null}
            <div
                className={cn(
                    "flex flex-wrap items-end justify-between gap-4",
                    wide ? "site-container" : "mx-auto w-full max-w-3xl"
                )}
            >
                {intro}
                {aside}
            </div>
            {children}
        </main>
    );
}
