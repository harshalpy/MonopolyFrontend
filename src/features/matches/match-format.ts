import type { MatchDetail, MatchSummary } from "@/schemas/matches";

const KIND: Record<MatchSummary["kind"], string> = {
    coinTable: "Coin table",
    publicRoom: "Public room",
    privateRoom: "Private room",
};

export const kindLabel = (kind: MatchSummary["kind"]) => KIND[kind];

export function ordinal(place: number) {
    const tens = place % 100;
    if (tens >= 11 && tens <= 13) return `${place}th`;
    return `${place}${["th", "st", "nd", "rd"][place % 10] ?? "th"}`;
}

export const resultLabel = (you: MatchSummary["you"]) =>
    you.won ? "Won" : `${ordinal(you.place)} place`;

export function durationLabel(seconds: number) {
    const whole = Math.max(0, Math.round(seconds));
    const pad = (n: number) => String(n).padStart(2, "0");
    const hours = Math.floor(whole / 3600);
    const minutes = Math.floor(whole / 60) % 60;
    if (hours > 0) return `${hours}h ${pad(minutes)}m`;
    return `${minutes}m ${pad(whole % 60)}s`;
}

export function winReasonText(match: Pick<MatchDetail, "winReason" | "settings">) {
    if (match.winReason === "timeUp") return "Time's up: highest net worth took it";
    const { setsToWin, cashToWin } = match.settings;
    if (setsToWin === null || cashToWin === null) return "Win goal reached";
    return `Win goal reached: ${setsToWin} sets and ${cashToWin}M banked`;
}

export function coinNet(net: number) {
    const amount = Math.abs(net).toLocaleString("en");
    if (net > 0) return `+${amount} Coins`;
    if (net < 0) return `−${amount} Coins`;
    return "±0 Coins";
}

export const finishedOn = (iso: string) =>
    new Date(iso).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
