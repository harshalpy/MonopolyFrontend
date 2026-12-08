"use client";

import { cn } from "@/lib/utils";
import { useHubError } from "./hub-errors";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useState, type FormEvent } from "react";
import { PRIMARY_BUTTON } from "@/features/auth/auth-styles";
import { allowDirectJoin } from "@/features/game/direct-join";
import { LinkIcon, KeyRoundIcon, ArrowRightIcon } from "lucide-react";

const CODE_LENGTH = 6;

export function JoinRoomForm() {
    const router = useRouter();
    const onError = useHubError();
    const [code, setCode] = useState("");
    const ready = code.length === CODE_LENGTH;
    function join(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!ready) {
            onError("Room codes have 6 letters and numbers");
            return;
        }
        allowDirectJoin(code);
        router.push(`/room/${code}`);
    }
    return (
        <form onSubmit={join} className="flex flex-1 flex-col gap-4 p-6 tall:gap-5 tall:p-7">
            <p className="flex items-start gap-2 text-sm text-muted-foreground">
                <KeyRoundIcon className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
                Enter the 6-character code your friend shared to take your seat.
            </p>
            <CodeSlots value={code} onChange={setCode} />
            <Button type="submit" className={cn(PRIMARY_BUTTON, "h-12")} disabled={!ready}>
                Join room <ArrowRightIcon data-icon="inline-end" />
            </Button>
            <p className="mt-auto flex items-center gap-2 border-t border-white/5 pt-4 text-xs text-muted-foreground">
                <LinkIcon className="size-3.5 shrink-0" aria-hidden="true" />
                Got an invite link instead? Just open it; it brings you straight to the table.
            </p>
        </form>
    );
}

function CodeSlots({ value, onChange }: { value: string; onChange: (code: string) => void }) {
    const [focused, setFocused] = useState(false);
    return (
        <label className="relative block">
            <span className="sr-only">Room code</span>
            <input
                name="code"
                value={value}
                onChange={(e) =>
                    onChange(
                        e.target.value
                            .toUpperCase()
                            .replace(/[^A-Z0-9]/g, "")
                            .slice(0, CODE_LENGTH)
                    )
                }
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                inputMode="text"
                maxLength={CODE_LENGTH}
                className="absolute inset-0 z-10 w-full cursor-text opacity-0"
            />
            <span aria-hidden="true" className="grid grid-cols-6 gap-2">
                {Array.from({ length: CODE_LENGTH }, (_, i) => {
                    const char = value[i];
                    const current = focused && i === Math.min(value.length, CODE_LENGTH - 1);
                    return (
                        <span
                            key={i}
                            className={cn(
                                "grid h-14 place-items-center rounded-xl border bg-white/[0.035] font-mono text-2xl font-semibold transition-all",
                                char
                                    ? "border-gold/45 text-foreground"
                                    : "border-white/10 text-muted-foreground/30",
                                current && "border-gold shadow-[0_0_0_3px_rgb(232_182_90/20%)]"
                            )}
                        >
                            {char ?? "·"}
                        </span>
                    );
                })}
            </span>
        </label>
    );
}
