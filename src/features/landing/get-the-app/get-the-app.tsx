import { assetUrl } from "@/lib/asset-url";
import { StoreCard, type Store } from "./store-card";
import { PageHeading } from "@/features/landing/page-heading";
import {
    PlayIcon,
    AppleIcon,
    WifiOffIcon,
    ArmchairIcon,
    MonitorSmartphoneIcon,
} from "lucide-react";

const STORES: Store[] = [
    {
        name: "App Store",
        devices: "For iPhone and iPad",
        action: "Download on the App Store",
        icon: AppleIcon,
        glow: "bg-[radial-gradient(circle_at_80%_45%,rgb(176_124_255/20%),transparent_60%)]",
        image: assetUrl("/illustrations/app/ios.jpg"),
    },
    {
        name: "Google Play",
        devices: "For Android phones and tablets",
        action: "Get it on Google Play",
        icon: PlayIcon,
        glow: "bg-[radial-gradient(circle_at_80%_45%,rgb(79_174_138/22%),transparent_60%)]",
        image: assetUrl("/illustrations/app/android.jpg"),
    },
];

const HIGHLIGHTS = [
    {
        icon: MonitorSmartphoneIcon,
        title: "Cross-play",
        body: "Web, iPhone, and Android players share the same rooms.",
    },
    {
        icon: WifiOffIcon,
        title: "Offline bots",
        body: "Practise against bots on your phone with no connection.",
    },
    {
        icon: ArmchairIcon,
        title: "Your seat is held",
        body: "Lose signal mid-match and you have 90 seconds to rejoin.",
    },
];

export function GetTheApp() {
    return (
        <section aria-labelledby="app-title" className="flex flex-1 flex-col">
            <PageHeading
                id="app-title"
                eyebrow="Get the app"
                title="Take your empire everywhere."
                description="One account, cross-play everywhere. Your Coins, wins, and cosmetics follow you between devices."
            />
            <ul className="mt-5 grid gap-4 md:grid-cols-2 lg:flex-1 lg:auto-rows-fr tall:mt-8 tall:gap-5">
                {STORES.map((store) => (
                    <li key={store.name}>
                        <StoreCard store={store} />
                    </li>
                ))}
            </ul>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 tall:mt-5">
                {HIGHLIGHTS.map(({ icon: Icon, title, body }) => (
                    <li
                        key={title}
                        className="flex items-start gap-3 rounded-xl border bg-card/60 p-3 sm:last:col-span-2 lg:last:col-span-1 tall:p-4"
                    >
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-gold">
                            <Icon className="size-4" aria-hidden="true" />
                        </span>
                        <div>
                            <h3 className="text-sm font-semibold">{title}</h3>
                            <p className="mt-0.5 text-sm text-muted-foreground">{body}</p>
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    );
}
