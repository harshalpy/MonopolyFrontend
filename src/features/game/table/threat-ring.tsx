import { cn } from "@/lib/utils";

const SIZE = 30;
const OUTER = 12;
const INNER = 7.5;

function Arc({ radius, share, className }: { radius: number; share: number; className: string }) {
    const length = 2 * Math.PI * radius;
    return (
        <>
            <circle r={radius} cx={SIZE / 2} cy={SIZE / 2} className="fill-none stroke-white/10" />
            <circle
                r={radius}
                cx={SIZE / 2}
                cy={SIZE / 2}
                strokeDasharray={length}
                strokeDashoffset={length * (1 - share)}
                strokeLinecap="round"
                className={cn("fill-none transition-[stroke-dashoffset] duration-700", className)}
            />
        </>
    );
}

export function ThreatRing({
    sets,
    cash,
    oneAway,
}: {
    sets: number;
    cash: number;
    oneAway: boolean;
}) {
    const label = `${Math.round(sets * 100)}% of sets, ${Math.round(cash * 100)}% of cash${oneAway ? ", one step from winning" : ""}`;
    return (
        <span
            role="img"
            aria-label={label}
            title={label}
            data-one-away={oneAway || undefined}
            className={cn("relative inline-grid shrink-0", oneAway && "animate-pulse")}
        >
            <svg width={SIZE} height={SIZE} className="-rotate-90 [&_circle]:stroke-[3]">
                <Arc radius={OUTER} share={sets} className="stroke-success" />
                <Arc radius={INNER} share={cash} className="stroke-gold" />
            </svg>
            {oneAway ? (
                <span className="absolute inset-0 rounded-full shadow-[0_0_14px_rgb(239_83_80/70%)]" />
            ) : null}
        </span>
    );
}
