import { cn } from "@/lib/utils";
import { Fragment } from "react";
import type { LucideIcon } from "lucide-react";

export const TIME_LABEL = { "10m": "10 min", "15m": "15 min", "untilWin": "Until win" } as const;

type SettingChoiceProps<T> = {
    label: string;
    icon: LucideIcon;
    values: readonly T[];
    current: T;
    text: (value: T) => string;
    onPick: (value: T) => void;
    disabled?: (value: T) => boolean;
};

export function SettingChoice<T>({
    label,
    icon: Icon,
    values,
    current,
    text,
    onPick,
    disabled,
}: SettingChoiceProps<T>) {
    return (
        <fieldset className="grid min-w-0 gap-2">
            <legend className="mb-1.5 flex items-center gap-1.5 text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
                <Icon className="size-3.5 text-gold/80" aria-hidden="true" />
                {label}
            </legend>
            <div className="flex min-w-0 rounded-xl border border-white/10 bg-white/[0.03] p-1">
                {values.map((value, index) => {
                    const active = value === current;
                    const prevActive = index > 0 && values[index - 1] === current;
                    return (
                        <Fragment key={String(value)}>
                            {index > 0 ? (
                                <span
                                    aria-hidden="true"
                                    className={cn(
                                        "my-1.5 w-px shrink-0 self-stretch bg-white/14 transition-opacity",
                                        (active || prevActive) && "opacity-0"
                                    )}
                                />
                            ) : null}
                            <button
                                type="button"
                                aria-pressed={active}
                                disabled={disabled?.(value)}
                                onClick={() => onPick(value)}
                                className={cn(
                                    "h-9 min-w-0 flex-auto truncate rounded-lg px-1.5 text-[0.8125rem] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:outline-none disabled:opacity-35",
                                    active
                                        ? "bg-gold text-[#1b1206] shadow-[0_4px_14px_-6px_rgb(232_182_90/80%)]"
                                        : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                                )}
                            >
                                {text(value)}
                            </button>
                        </Fragment>
                    );
                })}
            </div>
        </fieldset>
    );
}
