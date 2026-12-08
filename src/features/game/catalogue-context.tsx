"use client";

import type { Catalogue, CatalogueCard } from "@/schemas/game";
import { useMemo, useContext, createContext, type ReactNode } from "react";

interface CatalogueLookup {
    card: (id: string) => CatalogueCard | undefined;
    districtName: (id: string) => string;
    districtColor: (id: string) => string | undefined;
    districtGroup: (id: string) => string | undefined;
    setSize: (id: string) => number;
    fullRent: (id: string) => number | undefined;
}

const CatalogueContext = createContext<CatalogueLookup | null>(null);

export function CatalogueProvider({
    catalogue,
    children,
}: {
    catalogue: Catalogue;
    children: ReactNode;
}) {
    const lookup = useMemo<CatalogueLookup>(() => {
        const cards = new Map(catalogue.cards.map((card) => [card.id, card]));
        const districts = new Map(catalogue.districts.map((d) => [d.id, d]));
        return {
            card: (id) => cards.get(id),
            districtName: (id) => districts.get(id)?.name ?? id,
            districtColor: (id) => districts.get(id)?.color,
            districtGroup: (id) => districts.get(id)?.group,
            setSize: (id) => districts.get(id)?.rent.length ?? 0,
            fullRent: (id) => {
                const rent = districts.get(id)?.rent;
                return rent?.length ? rent[rent.length - 1] : undefined;
            },
        };
    }, [catalogue]);
    return <CatalogueContext.Provider value={lookup}>{children}</CatalogueContext.Provider>;
}

export function useCatalogue() {
    const lookup = useContext(CatalogueContext);
    if (!lookup) throw new Error("useCatalogue must be inside <CatalogueProvider>");
    return lookup;
}
