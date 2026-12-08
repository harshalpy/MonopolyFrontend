import Image from "next/image";
import { cn } from "@/lib/utils";
import { CheckIcon } from "lucide-react";
import { AssetImage } from "@/components/asset-image";
import type { CardArt } from "@/features/landing/card-art";

export type AuthArtwork = {
    src: string;
    title: string;
    body: string;
    points?: readonly string[];
    cards: readonly CardArt[];
};

const FAN = [
    "-rotate-12 translate-x-6 translate-y-3",
    "rotate-3 -translate-x-2",
    "rotate-[14deg] -translate-x-10 translate-y-5",
];

export function AuthArt({ src, title, body, points = [], cards }: AuthArtwork) {
    return (
        <div className="relative hidden min-h-[36rem] overflow-hidden md:order-first md:block">
            <AssetImage
                src={src}
                alt=""
                fill
                priority
                sizes="(min-width: 1024px) 640px, 50vw"
                className="object-cover object-top"
            />
            <div
                aria-hidden="true"
                className="absolute inset-0 bg-linear-to-t from-[#050505] via-[#050505]/70 via-35% to-transparent"
            />
            <div
                aria-hidden="true"
                className="absolute inset-0 bg-linear-to-r from-transparent via-transparent to-[#0b0b0b]/80"
            />
            <div aria-hidden="true" className="felt-texture absolute inset-0 opacity-40" />

            <div className="absolute top-6 left-6 flex items-center gap-2.5 rounded-full border border-white/10 bg-black/40 py-1.5 pr-4 pl-1.5 backdrop-blur-md">
                <AssetImage
                    src="/brand/logo-mark.png"
                    alt=""
                    width={28}
                    height={28}
                    className="rounded-full ring-1 ring-gold/40"
                />
                <span className="text-[0.7rem] font-semibold tracking-[0.24em] uppercase">
                    Deal Empire
                </span>
            </div>

            <div className="absolute inset-x-6 bottom-6 flex flex-col">
                <div aria-hidden="true" className="relative -mb-7 flex items-end self-end pr-2">
                    <AssetImage
                        src="/coins/gold.png"
                        alt=""
                        width={64}
                        height={64}
                        className="mr-1 mb-8 size-11 rotate-12 drop-shadow-[0_10px_18px_rgb(232_182_90/45%)]"
                    />
                    {cards.map((card, index) => (
                        <Image
                            key={card.src}
                            src={card.src}
                            alt=""
                            width={card.width}
                            height={card.height}
                            unoptimized
                            className={cn(
                                "-ml-6 h-auto w-[4.75rem] rounded-lg drop-shadow-[0_18px_22px_rgb(0_0_0/70%)] first:ml-0 lg:w-[5.25rem]",
                                FAN[index]
                            )}
                        />
                    ))}
                </div>
                <div className="relative grid gap-3 rounded-2xl border border-white/10 bg-black/55 p-5 shadow-[0_20px_60px_-20px_rgb(0_0_0/80%)] backdrop-blur-xl">
                    <h2 className="text-2xl font-semibold tracking-tight text-balance">{title}</h2>
                    <p
                        className={cn(
                            "text-sm leading-relaxed text-muted-foreground",
                            points.length > 0 && "hidden lg:block"
                        )}
                    >
                        {body}
                    </p>
                    {points.length > 0 ? (
                        <ul className="hidden gap-1.5 text-sm lg:grid">
                            {points.map((point) => (
                                <li key={point} className="flex items-center gap-2.5">
                                    <span className="grid size-5 shrink-0 place-items-center rounded-full bg-gold/15 text-gold ring-1 ring-gold/30">
                                        <CheckIcon className="size-3" aria-hidden="true" />
                                    </span>
                                    {point}
                                </li>
                            ))}
                        </ul>
                    ) : null}
                </div>
            </div>
        </div>
    );
}
