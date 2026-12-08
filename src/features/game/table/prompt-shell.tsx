import type { ReactNode } from "react";

export function Bar({
    icon,
    text,
    timer,
    children,
}: {
    icon: ReactNode;
    text: string;
    timer: ReactNode;
    children?: ReactNode;
}) {
    return (
        <div
            role="status"
            className="flex w-full flex-wrap items-center gap-x-2.5 gap-y-1.5 rounded-2xl border border-gold/35 bg-black/75 px-2.5 py-2 shadow-[0_12px_40px_-16px_rgb(0_0_0/80%),0_0_28px_rgb(232_182_90/10%)] backdrop-blur-md sm:flex-nowrap sm:gap-x-3 sm:px-3"
        >
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gold/10 text-gold ring-1 ring-gold/30 [&_svg]:size-[1.125rem]">
                {icon}
            </span>
            <p className="min-w-0 flex-1 text-sm leading-snug font-medium">{text}</p>
            <span className="shrink-0 text-xs font-medium text-muted-foreground tabular-nums">
                {timer}
            </span>
            {children ? (
                <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
                    {children}
                </div>
            ) : null}
        </div>
    );
}
