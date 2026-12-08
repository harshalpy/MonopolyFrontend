"use client";

import { TIME_LABEL } from "./setting-choice";
import type { RoomSettings } from "@/schemas/game";
import { LockIcon, GlobeIcon, TimerIcon, UsersIcon, TrophyIcon, HourglassIcon } from "lucide-react";

export function LobbySettings({ settings }: { settings: RoomSettings }) {
    return (
        <div className="mt-auto">
            <SettingChips settings={settings} />
        </div>
    );
}

function SettingChips({ settings }: { settings: RoomSettings }) {
    return (
        <ul aria-label="Room rules" className="flex flex-wrap justify-center gap-2">
            <SettingChip icon={settings.visibility === "public" ? GlobeIcon : LockIcon}>
                {settings.visibility === "public" ? "Public room" : "Private room"}
            </SettingChip>
            <SettingChip icon={TrophyIcon}>
                {`${settings.setsToWin} sets + ${settings.cashToWin}M wins`}
            </SettingChip>
            <SettingChip icon={HourglassIcon}>{TIME_LABEL[settings.timeLimit]}</SettingChip>
            <SettingChip icon={TimerIcon}>
                {settings.turnSeconds ? `${settings.turnSeconds}s turns` : "No turn timer"}
            </SettingChip>
            <SettingChip icon={UsersIcon}>
                {settings.teams ? "Teams 2v2" : `Up to ${settings.maxPlayers} players`}
            </SettingChip>
        </ul>
    );
}

function SettingChip({ icon: Icon, children }: { icon: typeof TimerIcon; children: string }) {
    return (
        <li className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-muted-foreground">
            <Icon className="size-3 opacity-70" aria-hidden="true" />
            {children}
        </li>
    );
}
