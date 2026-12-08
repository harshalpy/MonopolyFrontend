"use client";

import { cn } from "@/lib/utils";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createRoom } from "@/lib/api/rooms";
import { Button } from "@/components/ui/button";
import { PRIMARY_BUTTON } from "@/features/auth/auth-styles";
import { allowDirectJoin } from "@/features/game/direct-join";
import type { RoomOptions, RoomSettings } from "@/schemas/game";
import { TIME_LABEL, SettingChoice } from "@/features/play/setting-choice";
import {
    ClockIcon,
    UsersIcon,
    TimerIcon,
    TrophyIcon,
    SwordsIcon,
    LayersIcon,
    Loader2Icon,
    WalletIcon,
    ArrowRightIcon,
} from "lucide-react";

type Draft = Pick<
    RoomSettings,
    "maxPlayers" | "timeLimit" | "turnSeconds" | "teams" | "setsToWin" | "cashToWin" | "visibility"
>;

export function CreateRoomForm({
    options,
    onError,
    visibility,
}: {
    options: RoomOptions;
    onError: (message: string) => void;
    visibility?: RoomSettings["visibility"];
}) {
    const router = useRouter();
    const [busy, setBusy] = useState(false);
    const [settings, setSettings] = useState<Draft>({
        maxPlayers: options.playerCounts.max,
        timeLimit: options.timeLimits.default,
        turnSeconds: options.turnTimerSeconds.default,
        teams: false,
        setsToWin: options.setsToWin.default,
        cashToWin: options.cashToWin.default,
        visibility: visibility ?? "private",
    });
    const counts = Array.from(
        { length: options.playerCounts.max - options.playerCounts.min + 1 },
        (_, i) => options.playerCounts.min + i
    );
    const set = (patch: Partial<Draft>) => setSettings((s) => ({ ...s, ...patch }));

    async function create() {
        setBusy(true);
        try {
            const room = await createRoom(settings);
            allowDirectJoin(room.code);
            router.push(`/room/${room.code}`);
        } catch (e) {
            onError(e instanceof Error ? e.message : "Couldn't create the room");
            setBusy(false);
        }
    }

    return (
        <div className="grid gap-5">
            {visibility ? null : (
                <SettingChoice
                    label="Who can join"
                    icon={UsersIcon}
                    values={["private", "public"] as const}
                    current={settings.visibility}
                    text={(v) => (v === "public" ? "Public" : "Private")}
                    onPick={(next) => set({ visibility: next })}
                />
            )}
            <div className="grid gap-4 sm:grid-cols-2">
                <SettingChoice
                    label="Players"
                    icon={UsersIcon}
                    values={counts}
                    current={settings.maxPlayers}
                    text={String}
                    onPick={(maxPlayers) =>
                        set({ maxPlayers, teams: maxPlayers === 4 && settings.teams })
                    }
                />
                <SettingChoice
                    label="Match length"
                    icon={ClockIcon}
                    values={options.timeLimits.options}
                    current={settings.timeLimit}
                    text={(t) => TIME_LABEL[t]}
                    onPick={(timeLimit) => set({ timeLimit })}
                />
                <SettingChoice
                    label="Turn timer"
                    icon={TimerIcon}
                    values={options.turnTimerSeconds.options}
                    current={settings.turnSeconds}
                    text={(t) => (t ? `${t}s` : "Off")}
                    onPick={(turnSeconds) => set({ turnSeconds })}
                />
                <SettingChoice
                    label="Format"
                    icon={SwordsIcon}
                    values={[false, true]}
                    current={settings.teams}
                    text={(t) => (t ? "Teams 2v2" : "Free for all")}
                    onPick={(teams) => set(teams ? { teams, maxPlayers: 4 } : { teams })}
                />
                <SettingChoice
                    label="Sets to win"
                    icon={LayersIcon}
                    values={options.setsToWin.options}
                    current={settings.setsToWin}
                    text={(n) => `${n} sets`}
                    onPick={(setsToWin) => set({ setsToWin })}
                />
                <SettingChoice
                    label="Bank to win"
                    icon={WalletIcon}
                    values={options.cashToWin.options}
                    current={settings.cashToWin}
                    text={(m) => `${m}M`}
                    onPick={(cashToWin) => set({ cashToWin })}
                />
            </div>
            <RoomSummary settings={settings} />
            <Button
                className={cn(PRIMARY_BUTTON, "h-12")}
                disabled={busy}
                onClick={() => void create()}
            >
                {busy ? <Loader2Icon className="animate-spin" /> : null} Create room{" "}
                <ArrowRightIcon data-icon="inline-end" />
            </Button>
        </div>
    );
}

function RoomSummary({ settings }: { settings: Draft }) {
    const pace = [
        settings.teams ? "Teams 2v2" : `${settings.maxPlayers} players`,
        settings.turnSeconds ? `${settings.turnSeconds}s turns` : "no turn timer",
        settings.timeLimit === "untilWin"
            ? "until someone wins"
            : `${TIME_LABEL[settings.timeLimit]} match`,
    ];
    return (
        <div className="flex items-center gap-3 rounded-2xl border border-gold/25 bg-gold/[0.06] px-4 py-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gold/15 text-gold ring-1 ring-gold/30">
                <TrophyIcon className="size-4" aria-hidden="true" />
            </span>
            <div className="grid min-w-0 gap-0.5">
                <p className="text-sm">
                    Win with{" "}
                    <span className="font-semibold text-gold">{settings.setsToWin} sets</span> and{" "}
                    <span className="font-semibold text-gold">{settings.cashToWin}M</span> in the
                    bank at once
                </p>
                <p className="text-xs text-muted-foreground">{pace.join(" · ")}</p>
            </div>
        </div>
    );
}
