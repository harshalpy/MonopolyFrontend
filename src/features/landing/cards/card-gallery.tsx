import Image from "next/image";
import { deckArt } from "@/lib/deck-art";
import { CardFilter } from "./card-filter";
import { PageHeading } from "@/features/landing/page-heading";
import { GALLERY_CARDS, GALLERY_FILTER_LABEL, type GalleryCard } from "./gallery-cards";

export function CardGallery() {
    return (
        <section aria-labelledby="cards-title" className="flex flex-1 flex-col">
            <PageHeading
                id="cards-title"
                eyebrow="Cards"
                title="Every Monopoly Deal–style face in the deck."
                description="Browse Deal Empire’s full card list - property, wild, rent, action, and money - like a Monopoly Deal deck, with what each card does when you play it."
            />
            <CardFilter
                items={GALLERY_CARDS.map((card) => ({
                    id: card.art,
                    type: card.type,
                    node: <GalleryItem card={card} />,
                }))}
            />
        </section>
    );
}

function GalleryItem({ card }: { card: GalleryCard }) {
    return (
        <li className="grid content-start gap-3 rounded-2xl border border-white/8 bg-white/[0.025] p-3 [content-visibility:auto] [contain-intrinsic-size:auto_22rem] sm:p-4">
            <div className="grid place-items-center rounded-xl bg-[radial-gradient(circle_at_50%_35%,rgb(232_182_90/16%),transparent_70%)] py-3 sm:py-4">
                <Image
                    src={deckArt(card.art)}
                    alt={`${card.name} card`}
                    width={210}
                    height={323}
                    unoptimized
                    className="h-40 w-auto drop-shadow-[0_16px_20px_rgb(0_0_0/55%)] sm:h-52"
                />
            </div>
            <div className="grid gap-1.5">
                <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1">
                    <h2 className="text-[0.95rem] leading-snug font-semibold tracking-tight sm:text-base">
                        {card.name}
                    </h2>
                    <span className="shrink-0 rounded-md bg-white/6 px-2 py-0.5 text-[0.65rem] font-semibold tracking-[0.12em] whitespace-nowrap text-muted-foreground uppercase">
                        {GALLERY_FILTER_LABEL[card.type]}
                    </span>
                </div>
                <p className="text-sm font-medium text-gold tabular-nums">
                    {card.value === null ? "No bank value" : `${card.value}M bank value`}
                </p>
                <p className="text-[0.8rem] leading-relaxed text-muted-foreground sm:text-sm">
                    {card.use}
                </p>
            </div>
        </li>
    );
}
