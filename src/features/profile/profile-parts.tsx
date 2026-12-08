import { cn } from "@/lib/utils";
import { RankChip } from "./rank";
import { Medal, tierName } from "./medal";
import { AssetImage } from "@/components/asset-image";
import { PlayerAvatar } from "@/components/player-avatar";
import { PinIcon, LockIcon, GiftIcon, HeartIcon } from "lucide-react";
import type { Achievement, Profile, Progress } from "@/schemas/progress";

export const n = (value: number) => value.toLocaleString("en");

export const districtName = (id: string) =>
    id
        .split("-")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");

export const GROUP_LABEL: Record<Achievement["group"], string> = {
    growth: "Growth",
    collection: "Collection",
    social: "Social",
    gameplay: "Gameplay",
};

export function ProfileHeader({
    profile,
    progress,
    action,
}: {
    profile: Profile;
    progress?: Progress | null;
    action?: React.ReactNode;
}) {
    const share =
        progress && progress.next !== null && progress.step
            ? (progress.xp - progress.floor) / progress.step
            : 1;
    return (
        <div className="flex flex-wrap items-center gap-5">
            <div className="relative">
                <PlayerAvatar
                    name={profile.player.name}
                    image={profile.player.image}
                    size={88}
                    className="size-22 text-3xl font-bold ring-4 ring-gold/40"
                    fallbackClassName="bg-gold/15 text-gold"
                />
                <span className="absolute -right-1 -bottom-1 grid size-9 place-items-center rounded-full bg-[linear-gradient(135deg,#f6d892,#d69d3f)] text-sm font-bold text-[#1b1206] ring-4 ring-background">
                    {profile.level}
                </span>
            </div>
            <div className="grid min-w-0 flex-1 gap-2">
                <div className="flex flex-wrap items-center gap-3">
                    <h1 className="truncate text-3xl font-semibold tracking-tight">
                        {profile.player.name}
                    </h1>
                    <RankChip rank={profile.rank} />
                    <span className="flex items-center gap-1 rounded-full border border-coral/40 bg-coral/10 px-2.5 py-0.5 text-sm font-semibold text-coral">
                        <HeartIcon className="size-3.5 fill-coral" aria-hidden="true" />{" "}
                        {n(profile.likes)}
                    </span>
                </div>
                <div className="grid max-w-md gap-1">
                    <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
                        <span>Level {profile.level}</span>
                        <span>
                            {progress && progress.next !== null
                                ? `${n(progress.xp - progress.floor)} / ${n(progress.step ?? 0)} XP`
                                : `${n(profile.xp)} XP`}
                        </span>
                    </div>
                    <span className="h-2 overflow-hidden rounded-full bg-white/10">
                        <span
                            className="block h-full rounded-full bg-[linear-gradient(90deg,#d69d3f,#f6d892)]"
                            style={{ width: `${Math.round(Math.min(1, share) * 100)}%` }}
                        />
                    </span>
                </div>
            </div>
            {action}
        </div>
    );
}

export function StatTiles({ profile }: { profile: Profile }) {
    const tiles = [
        { label: "Wins", value: n(profile.wins) },
        { label: "Matches", value: n(profile.matches) },
        { label: "Best streak", value: n(profile.bestStreak) },
        {
            label: "Biggest pot",
            value: profile.biggestPot ? `${n(profile.biggestPot)} Coins` : "-",
        },
        {
            label: "Favourite district",
            value: profile.favouriteDistrict ? districtName(profile.favouriteDistrict) : "-",
        },
        { label: "Achievements", value: n(profile.achievementsEarned) },
    ];
    return (
        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {tiles.map((tile) => (
                <div
                    key={tile.label}
                    className="grid gap-0.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2"
                >
                    <dt className="text-[11px] text-muted-foreground">{tile.label}</dt>
                    <dd className="truncate font-semibold tabular-nums">{tile.value}</dd>
                </div>
            ))}
        </dl>
    );
}

export function PinnedMedals({ profile }: { profile: Profile }) {
    if (profile.medals.length === 0) return null;
    return (
        <ul aria-label="Pinned medals" className="flex flex-wrap gap-2">
            {profile.medals.map((medal) => (
                <li
                    key={medal.id}
                    className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-1 pr-3 pl-1 text-sm"
                >
                    <Medal
                        id={medal.id}
                        group={medal.group as Achievement["group"]}
                        tier={medal.tier}
                        size="sm"
                    />
                    <span className="font-medium">{medal.name}</span>
                    <span className="text-xs text-muted-foreground">{tierName(medal.tier)}</span>
                </li>
            ))}
        </ul>
    );
}

const ROAD_LINE = "absolute top-16 right-1/2 -left-1/2 h-1 -translate-y-1/2 rounded-full";

export function LevelRoad({ progress }: { progress: Progress }) {
    const share = progress.step ? Math.min(1, (progress.xp - progress.floor) / progress.step) : 1;
    return (
        <section aria-labelledby="road-title" className="grid gap-3">
            <div className="flex flex-wrap items-end justify-between gap-2">
                <h2 id="road-title" className="font-semibold">
                    Level road
                </h2>
                <p className="text-sm text-muted-foreground tabular-nums">
                    Level <span className="font-semibold text-foreground">{progress.level}</span>
                    {progress.next !== null ? (
                        <>
                            {" "}
                            ·{" "}
                            <span className="font-semibold text-gold">
                                {n(progress.next - progress.xp)} XP
                            </span>{" "}
                            to level {progress.level + 1}
                        </>
                    ) : (
                        " · max level"
                    )}
                </p>
            </div>
            <div className="-mx-2 overflow-x-auto px-2 pt-1 pb-3 [scrollbar-width:thin]">
                <ol className="flex min-w-max">
                    <RoadStop level={progress.level} coins={null} kind="current" fill={0} />
                    {progress.road.map((step, i) => (
                        <RoadStop
                            key={step.level}
                            level={step.level}
                            coins={step.coins}
                            kind={i === 0 ? "next" : step.milestone ? "milestone" : "later"}
                            milestone={step.milestone}
                            fill={i === 0 ? share : 0}
                        />
                    ))}
                </ol>
            </div>
        </section>
    );
}

type StopKind = "current" | "next" | "milestone" | "later";

const stopName = (kind: StopKind, level: number) => {
    if (kind === "current") return "You";
    return kind === "next" ? `Next · Lv ${level}` : `Lv ${level}`;
};

function StopLabel({
    level,
    kind,
    milestone,
}: {
    level: number;
    kind: StopKind;
    milestone: boolean;
}) {
    const lit = kind === "current" || kind === "next" || milestone;
    return (
        <span className={cn("text-xs", lit ? "font-semibold text-gold" : "text-muted-foreground")}>
            {stopName(kind, level)}
            {milestone ? (
                <span className="block text-[0.6rem] tracking-wider uppercase">Milestone</span>
            ) : null}
        </span>
    );
}

const NODE: Record<StopKind, string> = {
    current:
        "size-14 bg-linear-to-b from-[#f6d892] to-[#d69d3f] text-[#1b1206] shadow-[0_0_24px_rgb(232_182_90/55%)]",
    next: "size-12 border-2 border-gold bg-gold/15 text-gold shadow-[0_0_0_6px_rgb(232_182_90/12%),0_0_26px_rgb(232_182_90/45%)]",
    milestone:
        "size-14 bg-linear-to-b from-[#f6d892] to-[#b9822f] text-[#1b1206] ring-4 ring-gold/20",
    later: "size-11 border border-white/15 bg-[#151515] text-muted-foreground",
};

function RoadStop({
    level,
    coins,
    kind,
    milestone = false,
    fill,
}: {
    level: number;
    coins: number | null;
    kind: StopKind;
    milestone?: boolean;
    fill: number;
}) {
    return (
        <li className="relative grid w-28 shrink-0 justify-items-center gap-2 text-center">
            {kind === "current" ? null : (
                <>
                    <span aria-hidden="true" className={cn(ROAD_LINE, "bg-white/10")} />
                    {fill > 0 ? (
                        <span
                            aria-hidden="true"
                            className={cn(ROAD_LINE, "bg-linear-to-r from-[#d69d3f] to-[#f6d892]")}
                            style={{ right: `${150 - fill * 100}%` }}
                        />
                    ) : null}
                </>
            )}
            <span
                className={cn(
                    "flex h-7 items-center gap-1 rounded-full px-2.5 text-xs font-bold tabular-nums",
                    coins === null && "invisible",
                    milestone ? "bg-gold text-[#1b1206]" : "bg-gold/10 text-gold"
                )}
            >
                <AssetImage src="/coins/gold.png" alt="" width={14} height={14} />+{n(coins ?? 0)}
            </span>
            <span className="relative z-10 grid size-14 place-items-center">
                <span
                    className={cn(
                        "grid place-items-center rounded-full font-bold tabular-nums",
                        NODE[kind],
                        kind === "next" && "animate-pulse"
                    )}
                >
                    {kind === "milestone" ? (
                        <GiftIcon className="size-6" aria-hidden="true" />
                    ) : (
                        level
                    )}
                </span>
            </span>
            <StopLabel level={level} kind={kind} milestone={milestone} />
        </li>
    );
}

export function AchievementCard({
    achievement,
    pinned,
    canPin,
    onPin,
}: {
    achievement: Achievement;
    pinned: boolean;
    canPin: boolean;
    onPin?: () => void;
}) {
    const goal = achievement.tiers[Math.min(achievement.tier, 2)] ?? 1;
    const done = achievement.tier >= 3;
    return (
        <li
            className={cn(
                "flex items-center gap-3 rounded-2xl border p-3",
                pinned ? "border-gold/50 bg-gold/[0.07]" : "border-white/10 bg-white/[0.03]"
            )}
        >
            {achievement.hidden ? (
                <span className="grid size-12 shrink-0 place-items-center rounded-full border border-dashed border-white/20">
                    <LockIcon className="size-5 text-muted-foreground" aria-hidden="true" />
                </span>
            ) : (
                <Medal id={achievement.id} group={achievement.group} tier={achievement.tier} />
            )}
            <div className="grid min-w-0 flex-1 gap-1">
                <p className="flex items-center gap-2 font-semibold">
                    <span className="truncate">{achievement.name}</span>
                    <span className="text-xs font-normal text-muted-foreground">
                        {tierName(achievement.tier)}
                    </span>
                </p>
                <p className="text-xs text-muted-foreground">{achievement.description}</p>
                {!achievement.hidden && !done ? (
                    <span className="h-1.5 overflow-hidden rounded-full bg-white/10">
                        <span
                            className="block h-full rounded-full bg-gold"
                            style={{
                                width: `${Math.round(Math.min(1, achievement.value / goal) * 100)}%`,
                            }}
                        />
                    </span>
                ) : null}
            </div>
            {onPin && achievement.tier > 0 ? (
                <button
                    type="button"
                    onClick={onPin}
                    disabled={!pinned && !canPin}
                    aria-pressed={pinned}
                    aria-label={
                        pinned
                            ? `Unpin ${achievement.name}`
                            : `Pin ${achievement.name} to your profile`
                    }
                    className={cn(
                        "grid size-8 shrink-0 place-items-center rounded-full border transition-colors disabled:opacity-30",
                        pinned
                            ? "border-gold bg-gold text-black"
                            : "border-white/15 text-muted-foreground hover:text-foreground"
                    )}
                >
                    <PinIcon className="size-4" />
                </button>
            ) : null}
        </li>
    );
}
