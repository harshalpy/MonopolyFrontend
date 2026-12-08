"use client";

import type { CSSProperties } from "react";
import "./game-motion.css";

const COLORS = [
    "#e8b65a",
    "#f6cf4a",
    "#ef5350",
    "#7cc7f2",
    "#3fbf7a",
    "#c07ce0",
    "#f39a3c",
    "#fff6d8",
];

type Piece = {
    left: string;
    color: string;
    delay: string;
    duration: string;
    drift: string;
    w: string;
    h: string;
    radius: string;
};

function pieces(count: number, seed: number): Piece[] {
    return Array.from({ length: count }, (_, i) => {
        const n = i + seed;
        const ribbon = n % 5 === 0;
        return {
            left: `${(n * 37 + seed * 13) % 100}%`,
            color: COLORS[n % COLORS.length]!,
            delay: `${(n % 16) * 0.07}s`,
            duration: `${2.4 + (n % 6) * 0.35}s`,
            drift: `${((n * 11) % 23) - 11}vw`,
            w: ribbon ? "0.2rem" : n % 3 === 0 ? "0.55rem" : "0.35rem",
            h: ribbon ? "0.85rem" : n % 3 === 0 ? "0.55rem" : "0.7rem",
            radius: n % 4 === 0 ? "999px" : "1px",
        };
    });
}

const FALL = pieces(42, 1);
const BURST_L = pieces(18, 7);
const BURST_R = pieces(18, 19);

export function Confetti({ intense = true }: { intense?: boolean }) {
    const fall = intense ? FALL : FALL.slice(0, 20);
    return (
        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 overflow-hidden motion-reduce:hidden"
        >
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgb(232_182_90/28%),transparent_55%),radial-gradient(ellipse_40%_35%_at_0%_100%,rgb(232_182_90/12%),transparent_60%),radial-gradient(ellipse_40%_35%_at_100%_100%,rgb(239_83_80/10%),transparent_60%)]" />

            {fall.map((p, i) => (
                <span
                    key={`f-${i}`}
                    className="animate-confetti absolute top-0 block opacity-0"
                    style={pieceStyle(p)}
                />
            ))}

            {intense
                ? BURST_L.map((p, i) => (
                      <span
                          key={`l-${i}`}
                          className="animate-confetti-burst absolute bottom-[18%] left-[8%] block opacity-0 md:bottom-[22%] md:left-[12%]"
                          style={burstStyle(p, -1, i)}
                      />
                  ))
                : null}
            {intense
                ? BURST_R.map((p, i) => (
                      <span
                          key={`r-${i}`}
                          className="animate-confetti-burst absolute right-[8%] bottom-[18%] block opacity-0 md:right-[12%] md:bottom-[22%]"
                          style={burstStyle(p, 1, i)}
                      />
                  ))
                : null}
        </div>
    );
}

function pieceStyle(p: Piece): CSSProperties {
    return {
        left: p.left,
        width: p.w,
        height: p.h,
        borderRadius: p.radius,
        backgroundColor: p.color,
        animationDelay: p.delay,
        animationDuration: p.duration,
        ["--drift" as string]: p.drift,
    };
}

function burstStyle(p: Piece, side: -1 | 1, i: number): CSSProperties {
    const spread = 12 + (i % 9) * 3;
    const lift = 38 + (i % 7) * 4;
    return {
        width: p.w,
        height: p.h,
        borderRadius: p.radius,
        backgroundColor: p.color,
        animationDelay: `${0.05 + i * 0.035}s`,
        animationDuration: `${1.5 + (i % 5) * 0.2}s`,
        ["--burst-x" as string]: `${side * spread}vw`,
        ["--burst-y" as string]: `${-lift}vh`,
        ["--burst-rot" as string]: `${side * (420 + i * 25)}deg`,
    };
}
