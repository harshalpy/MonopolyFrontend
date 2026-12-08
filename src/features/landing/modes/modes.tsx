import { assetUrl } from "@/lib/asset-url";
import type { CoinTables } from "@/schemas/game";
import { ModeCard, type GameMode } from "./mode-card";
import { PageHeading } from "@/features/landing/page-heading";
import { coinFormatLabels, teamsFormatLabel } from "@/features/landing/marketing-copy";
import {
    BotIcon,
    ZapIcon,
    UsersIcon,
    CoinsIcon,
    PartyPopperIcon,
    GraduationCapIcon,
} from "lucide-react";

const COIN_PITCH = "Everyone pays the same entry and the winner collects every entry.";

function coinMode(tables: CoinTables | null): GameMode {
    const labels = coinFormatLabels(tables);
    const teams = teamsFormatLabel(tables);
    return {
        name: "Coin tables",
        image: assetUrl("/illustrations/modes/coin-tables.jpg"),
        tag: labels.length > 0 ? labels.join(" · ") : undefined,
        icon: CoinsIcon,
        tint: "text-gold",
        href: "/coin-tables",
        body: teams ? `${COIN_PITCH} ${teams} also comes as Teams 2v2.` : COIN_PITCH,
    };
}

const modesWith = (tables: CoinTables | null): GameMode[] => [
    {
        name: "Tutorial",
        image: assetUrl("/illustrations/modes/tutorial.jpg"),
        tag: "Start here",
        icon: GraduationCapIcon,
        tint: "text-emerald",
        href: "/learn",
        body: "A guided first match with Felix that teaches every card, one play at a time.",
    },
    {
        name: "Solo vs bots",
        image: assetUrl("/illustrations/modes/bots.jpg"),
        tag: "Always free",
        icon: BotIcon,
        tint: "text-emerald",
        href: "/play",
        body: "Practise against Easy, Normal, or Hard bots. The fastest way to learn every card.",
    },
    {
        name: "Friend mode",
        image: assetUrl("/illustrations/modes/friends.jpg"),
        tag: "Always free",
        icon: UsersIcon,
        tint: "text-coral",
        href: "/play",
        body: "Share a room code and play free-for-all or Teams 2v2. Short a player? Add a bot.",
    },
    coinMode(tables),
    {
        name: "Quick Match",
        image: assetUrl("/illustrations/modes/quick-match.jpg"),
        tag: "Free",
        icon: ZapIcon,
        tint: "text-coral",
        href: "/online",
        body: "Jump into a public match with players near your skill, with no Coins at stake.",
    },
    {
        name: "Party mode",
        image: assetUrl("/illustrations/modes/party.jpg"),
        tag: "Bigger tables",
        icon: PartyPopperIcon,
        tint: "text-gold",
        body: "Room for the whole group, with a larger deck so there's enough to go around.",
    },
];

export function Modes({ coinTables }: { coinTables: CoinTables | null }) {
    return (
        <section aria-labelledby="modes-title" className="flex flex-1 flex-col mid:py-4 tall:py-2">
            <PageHeading
                id="modes-title"
                eyebrow="Modes"
                title="Play Monopoly Deal online your way."
                description="Learn with Felix, practise against bots, invite friends, match online, or play Coin tables - free Monopoly Deal–style modes in the browser."
            />
            <ul className="mt-4 grid flex-1 auto-rows-fr gap-3 mid:mt-6 mid:gap-4 tall:mt-10 tall:gap-5 md:grid-cols-2 lg:grid-cols-3">
                {modesWith(coinTables).map((mode) => (
                    <li key={mode.name}>
                        <ModeCard mode={mode} />
                    </li>
                ))}
            </ul>
        </section>
    );
}
