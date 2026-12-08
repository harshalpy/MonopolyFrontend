import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AssetImage } from "@/components/asset-image";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";

export type Store = {
    name: string;
    devices: string;
    action: string;
    icon: LucideIcon;
    glow: string;
    image: string;
};

export function StoreCard({ store }: { store: Store }) {
    const Icon = store.icon;

    return (
        <Card className="group relative h-full gap-0 overflow-hidden p-0 lg:min-h-56">
            <div aria-hidden="true" className={cn("absolute inset-0", store.glow)} />
            <div className="relative aspect-[16/9] w-full lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[58%]">
                <AssetImage
                    src={store.image}
                    alt={`Deal Empire on ${store.name}`}
                    fill
                    sizes="(min-width: 1800px) 420px, (min-width: 1024px) 30vw, (min-width: 768px) 50vw, 100vw"
                    className="mask-[linear-gradient(to_bottom,black_55%,transparent)] object-cover mix-blend-lighten transition-transform duration-700 group-hover:scale-105 lg:mask-[linear-gradient(to_right,transparent,black_35%,black_85%,transparent)]"
                />
            </div>
            <div
                aria-hidden="true"
                className="absolute inset-y-0 left-0 hidden w-[62%] bg-linear-to-r from-card from-70% to-transparent lg:block"
            />
            <div className="relative z-10 -mt-6 flex flex-col justify-between gap-3 p-5 lg:mt-0 lg:h-full lg:w-[55%] tall:gap-6 tall:p-8">
                <div className="flex items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-xl bg-secondary ring-1 ring-border tall:size-11">
                        <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <Badge variant="outline" className="border-gold/40 text-gold">
                        Coming soon
                    </Badge>
                </div>
                <div className="grid gap-2">
                    <CardTitle className="text-xl font-semibold tall:text-3xl">
                        <h2>{store.name}</h2>
                    </CardTitle>
                    <CardDescription className="text-base">{store.devices}</CardDescription>
                    <Button
                        size="lg"
                        variant="outline"
                        disabled
                        className="mt-2 h-10 w-fit px-4 tall:mt-4 tall:h-11"
                    >
                        <Icon data-icon="inline-start" />
                        {store.action}
                    </Button>
                </div>
            </div>
        </Card>
    );
}
