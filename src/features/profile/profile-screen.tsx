"use client";

import Link from "next/link";
import { RankCard } from "./rank";
import { RecordCard } from "./record-card";
import { useState, useEffect } from "react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { MissionsPanel } from "./missions-panel";
import { withNext } from "@/features/auth/auth-next";
import { HeartIcon, Loader2Icon } from "lucide-react";
import { PRIMARY_BUTTON } from "@/features/auth/auth-styles";
import { RecentMatches } from "@/features/matches/recent-matches";
import type { Likes, Profile, Progress } from "@/schemas/progress";
import { getLikes, setPins, getProfile, likePlayer, getProgress } from "@/lib/api/progress";
import {
    LevelRoad,
    StatTiles,
    GROUP_LABEL,
    PinnedMedals,
    ProfileHeader,
    AchievementCard,
} from "./profile-parts";

function Shell({ children }: { children: React.ReactNode }) {
    return (
        <main className="relative isolate grid flex-1 content-start gap-6 px-5 py-8 lg:py-10">
            <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_55%_at_50%_0%,rgb(232_182_90/14%),transparent_70%)]"
            />
            <div className="site-container grid gap-6">{children}</div>
        </main>
    );
}

const Spinner = () => (
    <Shell>
        <Loader2Icon className="mx-auto size-8 animate-spin text-gold" aria-label="Loading" />
    </Shell>
);

export function MyProfile() {
    const { data: session, isPending } = authClient.useSession();
    const userId = session?.user.id;
    const [profile, setProfile] = useState<Profile | null>(null);
    const [progress, setProgress] = useState<Progress | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!userId) return;
        let live = true;
        Promise.all([getProfile(userId), getProgress()])
            .then(([p, g]) => {
                if (!live) return;
                setProfile(p);
                setProgress(g);
            })
            .catch(() => {
                if (live) setError("Couldn't load your profile.");
            });
        return () => {
            live = false;
        };
    }, [userId]);

    if (isPending) return <Spinner />;
    if (!session)
        return (
            <Shell>
                <div className="mx-auto grid max-w-md gap-3 text-center">
                    <p className="text-lg font-semibold">Log in to see your profile</p>
                    <Button size="lg" className={PRIMARY_BUTTON} asChild>
                        <Link href={withNext("/login", "/profile")}>Log in</Link>
                    </Button>
                </div>
            </Shell>
        );
    if (error)
        return (
            <Shell>
                <p className="text-center text-muted-foreground">{error}</p>
            </Shell>
        );
    if (!profile || !progress) return <Spinner />;

    async function togglePin(id: string) {
        if (!progress || !profile) return;
        const next = progress.pinned.includes(id)
            ? progress.pinned.filter((p) => p !== id)
            : [...progress.pinned, id].slice(0, progress.maxPins);
        const pinned = await setPins(next);
        setProgress({ ...progress, pinned });
        setProfile(await getProfile(profile.player.id));
    }

    const groups = (["growth", "collection", "social", "gameplay"] as const).map((group) => ({
        group,
        items: progress.achievements.filter((a) => a.group === group),
    }));

    return (
        <Shell>
            <section
                aria-label="Your profile"
                className="grid gap-5 rounded-3xl border border-gold/25 bg-[linear-gradient(160deg,rgb(40_30_12/80%),rgb(11_11_11/92%)_55%)] p-6"
            >
                <ProfileHeader profile={profile} progress={progress} />
                <RankCard rank={profile.rank} />
                <PinnedMedals profile={profile} />
                <StatTiles profile={profile} />
            </section>
            <div className="grid items-start gap-6 lg:grid-cols-[1fr_1.4fr]">
                <div className="grid gap-6">
                    <MissionsPanel />
                    <div className="rounded-3xl border border-white/10 bg-[#0b0b0b]/85 p-5">
                        <LevelRoad progress={progress} />
                    </div>
                    <RecordCard />
                    <RecentMatches />
                </div>
                <section
                    aria-labelledby="ach-title"
                    className="grid gap-4 rounded-3xl border border-white/10 bg-[#0b0b0b]/85 p-5"
                >
                    <div className="flex items-baseline justify-between gap-3">
                        <h2 id="ach-title" className="font-semibold">
                            Achievements
                        </h2>
                        {progress.maxPins > 0 ? (
                            <span className="text-xs text-muted-foreground">
                                Pin up to {progress.maxPins} to your profile (
                                {progress.pinned.length}/{progress.maxPins})
                            </span>
                        ) : null}
                    </div>
                    {groups.map(({ group, items }) => (
                        <div key={group} className="grid gap-2">
                            <p className="text-xs font-semibold tracking-[0.18em] text-gold uppercase">
                                {GROUP_LABEL[group]}
                            </p>
                            <ul className="grid gap-2 sm:grid-cols-2">
                                {items.map((a) => (
                                    <AchievementCard
                                        key={a.id}
                                        achievement={a}
                                        pinned={progress.pinned.includes(a.id)}
                                        canPin={progress.pinned.length < progress.maxPins}
                                        onPin={() => void togglePin(a.id)}
                                    />
                                ))}
                            </ul>
                        </div>
                    ))}
                </section>
            </div>
        </Shell>
    );
}

function LikeButton({ id, onLiked }: { id: string; onLiked: () => void }) {
    const [likes, setLikes] = useState<Likes | null>(null);
    const [failed, setFailed] = useState<string | null>(null);

    useEffect(() => {
        getLikes()
            .then(setLikes)
            .catch(() => undefined);
    }, []);

    const liked = likes?.given.includes(id) ?? false;
    async function like() {
        try {
            setLikes(await likePlayer(id));
            onLiked();
        } catch (e) {
            setFailed(e instanceof Error ? e.message : "Couldn't like this player");
        }
    }
    return (
        <div className="grid justify-items-end gap-1">
            <Button
                variant="outline"
                className="rounded-full border-coral/50 text-coral hover:bg-coral/10"
                disabled={liked || likes?.remaining === 0}
                onClick={() => void like()}
            >
                <HeartIcon className={liked ? "fill-coral" : ""} data-icon="inline-start" />
                {liked ? "Liked" : `Like (${likes?.remaining ?? 0} left today)`}
            </Button>
            {failed ? <p className="text-xs text-destructive">{failed}</p> : null}
        </div>
    );
}

export function PlayerProfile({ id }: { id: string }) {
    const { data: session } = authClient.useSession();
    const [profile, setProfile] = useState<Profile | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let live = true;
        getProfile(id)
            .then((p) => {
                if (live) setProfile(p);
            })
            .catch(() => {
                if (live) setError("There's no player here.");
            });
        return () => {
            live = false;
        };
    }, [id]);

    if (error)
        return (
            <Shell>
                <p className="text-center text-muted-foreground">{error}</p>
            </Shell>
        );
    if (!profile) return <Spinner />;
    const canLike = Boolean(session) && session?.user.id !== id;

    return (
        <Shell>
            <section
                aria-label={`${profile.player.name}'s profile`}
                className="grid gap-5 rounded-3xl border border-gold/25 bg-[linear-gradient(160deg,rgb(40_30_12/80%),rgb(11_11_11/92%)_55%)] p-6"
            >
                <ProfileHeader
                    profile={profile}
                    action={
                        canLike ? (
                            <LikeButton
                                id={id}
                                onLiked={() => void getProfile(id).then(setProfile)}
                            />
                        ) : null
                    }
                />
                <RankCard rank={profile.rank} />
                <PinnedMedals profile={profile} />
                <StatTiles profile={profile} />
            </section>
        </Shell>
    );
}
