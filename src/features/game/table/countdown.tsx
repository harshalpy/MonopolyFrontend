"use client";

import { useState, useEffect } from "react";
import { formatClock, secondsElapsed, secondsLeft } from "./table-utils";

function useSecondsLeft(deadline: number | null) {
    const [left, setLeft] = useState(() => secondsLeft(deadline, Date.now()));
    useEffect(() => {
        const tick = () => setLeft(secondsLeft(deadline, Date.now()));
        tick();
        if (deadline === null) return;
        const id = setInterval(tick, 250);
        return () => clearInterval(id);
    }, [deadline]);
    return left;
}

function useSecondsElapsed(startedAt: number) {
    const [elapsed, setElapsed] = useState(() => secondsElapsed(startedAt, Date.now()));
    useEffect(() => {
        const tick = () => setElapsed(secondsElapsed(startedAt, Date.now()));
        tick();
        const id = setInterval(tick, 250);
        return () => clearInterval(id);
    }, [startedAt]);
    return elapsed;
}

type CountdownProps = {
    deadline: number | null;
    format?: "seconds" | "clock";
    className?: string;
    /** Shown when there is no deadline - keeps the timer chrome visible without ticking. */
    idle?: string;
};

export function Countdown({ deadline, format = "seconds", className, idle }: CountdownProps) {
    const left = useSecondsLeft(deadline);
    if (left === null) {
        if (idle === undefined) return null;
        return (
            <span className={className} aria-label="No turn timer">
                {idle}
            </span>
        );
    }
    return <span className={className}>{format === "clock" ? formatClock(left) : `${left}s`}</span>;
}

export function ElapsedClock({ startedAt, className }: { startedAt: number; className?: string }) {
    const elapsed = useSecondsElapsed(startedAt);
    return <span className={className}>{formatClock(elapsed)}</span>;
}
