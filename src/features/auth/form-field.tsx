"use client";

import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EyeIcon, EyeOffIcon, type LucideIcon } from "lucide-react";
import { useState, type ReactNode, type ComponentProps } from "react";

type FormFieldProps = ComponentProps<typeof Input> & {
    id: string;
    label: string;
    icon?: LucideIcon;
    hint?: ReactNode;
};

export function FormField({
    id,
    label,
    icon: Icon,
    hint,
    type,
    className,
    ...input
}: FormFieldProps) {
    const [revealed, setRevealed] = useState(false);
    const isPassword = type === "password";

    return (
        <div className="grid gap-1.5">
            <div className="flex items-center justify-between gap-2">
                <Label htmlFor={id} className="text-[0.8rem] font-medium text-foreground/80">
                    {label}
                </Label>
                {hint}
            </div>
            <div className="group relative">
                {Icon ? (
                    <>
                        <Icon
                            aria-hidden="true"
                            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-gold"
                        />
                        <span
                            aria-hidden="true"
                            className="pointer-events-none absolute top-1/2 left-10 h-5 w-px -translate-y-1/2 bg-white/15 transition-colors group-focus-within:bg-gold/50"
                        />
                    </>
                ) : null}
                <Input
                    id={id}
                    name={id}
                    type={isPassword && revealed ? "text" : type}
                    className={cn(
                        "h-11 rounded-xl border-white/10 bg-white/[0.035] shadow-[inset_0_1px_0_rgb(255_255_255/4%)] transition-colors placeholder:text-muted-foreground/60 hover:border-white/20 focus-visible:border-gold/60 focus-visible:ring-gold/20",
                        Icon && "pl-13",
                        isPassword && "pr-12",
                        className
                    )}
                    {...input}
                />
                {isPassword ? (
                    <button
                        type="button"
                        onClick={() => setRevealed((value) => !value)}
                        aria-label={revealed ? "Hide password" : "Show password"}
                        className="absolute top-1/2 right-0 grid size-11 -translate-y-1/2 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:outline-none"
                    >
                        {revealed ? (
                            <EyeOffIcon className="size-4" />
                        ) : (
                            <EyeIcon className="size-4" />
                        )}
                    </button>
                ) : null}
            </div>
        </div>
    );
}
