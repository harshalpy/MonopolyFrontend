"use client";

import { cn } from "@/lib/utils";
import { useState, Fragment, type ReactNode } from "react";
import { GALLERY_FILTERS, GALLERY_FILTER_LABEL, type GalleryFilter } from "./gallery-cards";

type FilterItem = { id: string; type: Exclude<GalleryFilter, "all">; node: ReactNode };

export function CardFilter({ items }: { items: readonly FilterItem[] }) {
    const [filter, setFilter] = useState<GalleryFilter>("all");
    const shown = filter === "all" ? items : items.filter((item) => item.type === filter);
    return (
        <>
            <div
                role="toolbar"
                aria-label="Filter cards by type"
                className="sticky top-[4.5rem] z-20 mt-6 -mx-1 flex gap-1 overflow-x-auto rounded-xl border border-white/10 bg-[#0b0b0b]/85 p-1 shadow-[0_12px_30px_-18px_rgb(0_0_0/90%)] backdrop-blur-xl sm:mx-0 sm:w-fit sm:flex-wrap sm:gap-1.5 sm:p-1.5 tall:mt-8"
            >
                {GALLERY_FILTERS.map((key) => {
                    const active = filter === key;
                    return (
                        <button
                            key={key}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setFilter(key)}
                            className={cn(
                                "h-11 shrink-0 rounded-lg px-2.5 text-sm font-medium whitespace-nowrap transition-colors sm:h-9 sm:px-3.5",
                                active
                                    ? "bg-gold text-[#1b1206] shadow-[0_4px_14px_-6px_rgb(232_182_90/80%)]"
                                    : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                            )}
                        >
                            {GALLERY_FILTER_LABEL[key]}
                        </button>
                    );
                })}
            </div>
            <ul className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
                {shown.map((item) => (
                    <Fragment key={item.id}>{item.node}</Fragment>
                ))}
            </ul>
        </>
    );
}
