import { BotIcon, TimerIcon, MonitorSmartphoneIcon } from "lucide-react";
import { matchLength, type RoomDefaults } from "@/features/landing/marketing-copy";

export function HeroHighlights({ defaults }: { defaults: RoomDefaults }) {
    const highlights = [
        { icon: MonitorSmartphoneIcon, label: "Web, iOS and Android" },
        { icon: TimerIcon, label: matchLength(defaults) },
        { icon: BotIcon, label: "Friends or bots" },
    ];
    return (
        <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground">
            {highlights.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-2">
                    <Icon className="size-4 text-gold" aria-hidden="true" />
                    {label}
                </li>
            ))}
        </ul>
    );
}
