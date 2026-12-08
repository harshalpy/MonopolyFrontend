"use client";

import { cn } from "@/lib/utils";
import { HeartIcon } from "lucide-react";
import { useState, useEffect } from "react";
import { authClient } from "@/lib/auth-client";
import type { Likes } from "@/schemas/progress";
import { getLikes, likePlayer } from "@/lib/api/progress";

export type LikesState = {
    likes: Likes | null;
    signedIn: boolean;
    like: (playerId: string) => void;
};

export function useLikes(): LikesState {
    const { data: session } = authClient.useSession();
    const [likes, setLikes] = useState<Likes | null>(null);
    const signedIn = Boolean(session);

    useEffect(() => {
        if (!signedIn) return;
        getLikes()
            .then(setLikes)
            .catch(() => undefined);
    }, [signedIn]);

    const like = (playerId: string) => {
        setLikes((current) =>
            current
                ? {
                      given: [...current.given, playerId],
                      remaining: Math.max(0, current.remaining - 1),
                  }
                : current
        );
        void likePlayer(playerId)
            .then(setLikes)
            .catch(() => getLikes().then(setLikes))
            .catch(() => undefined);
    };

    return { likes, signedIn, like };
}

export function LikeButton({
    playerId,
    name,
    state,
}: {
    playerId: string;
    name: string;
    state: LikesState;
}) {
    const liked = state.likes?.given.includes(playerId) ?? false;
    const out = !liked && state.likes?.remaining === 0;
    return (
        <button
            type="button"
            aria-label={liked ? `You liked ${name}` : `Like ${name}`}
            aria-pressed={liked}
            title={out ? "No likes left today" : undefined}
            disabled={liked || out || !state.likes}
            onClick={() => state.like(playerId)}
            className={cn(
                "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors disabled:cursor-default",
                liked
                    ? "border-coral/40 bg-coral/10 text-coral"
                    : "border-white/15 text-muted-foreground hover:border-coral/50 hover:bg-coral/10 hover:text-coral disabled:opacity-50"
            )}
        >
            <HeartIcon className={cn("size-3.5", liked && "fill-coral")} aria-hidden="true" />
            {liked ? "Liked" : "Like"}
        </button>
    );
}
