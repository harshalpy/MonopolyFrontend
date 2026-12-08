import { assetUrl } from "@/lib/asset-url";
import type { DailyStatus } from "@/schemas/puzzles";
import { MOVES, headline, stopwatch } from "./puzzle-text";

const W = 1080;
const H = 1350;
const PAD = 72;
const GOLD = "#e8b65a";
const MUTED = "#a1a1aa";
const EMOJI = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji"';

type Ctx = CanvasRenderingContext2D;

function load(src: string) {
    const img = new Image();
    img.src = src;
    return img.decode().then(
        () => img,
        () => null
    );
}

const fontFamily = () => `${getComputedStyle(document.body).fontFamily}, ${EMOJI}`;

function font(ctx: Ctx, size: number, weight = 600, spacing = 0) {
    ctx.font = `${weight} ${size}px ${fontFamily()}`;
    ctx.letterSpacing = `${spacing}px`;
}

type Box = { x: number; y: number; w: number; h: number; r: number };

function roundRect(ctx: Ctx, { x, y, w, h, r }: Box) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
}

function wrap(ctx: Ctx, text: string, width: number) {
    const lines: string[] = [];
    let line = "";
    for (const word of text.split(" ")) {
        const next = line ? `${line} ${word}` : word;
        if (ctx.measureText(next).width > width && line) {
            lines.push(line);
            line = word;
        } else line = next;
    }
    if (line) lines.push(line);
    return lines;
}

function background(ctx: Ctx, art: HTMLImageElement | null) {
    ctx.fillStyle = "#0b0b0b";
    ctx.fillRect(0, 0, W, H);
    if (art) {
        const h = (art.height / art.width) * W;
        ctx.globalAlpha = 0.6;
        ctx.drawImage(art, 0, 0, W, h);
        ctx.globalAlpha = 1;
    }
    const fade = ctx.createLinearGradient(0, 260, 0, 760);
    fade.addColorStop(0, "rgba(11,11,11,0)");
    fade.addColorStop(1, "rgba(11,11,11,1)");
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, W, H);
    const glow = ctx.createRadialGradient(W / 2, 0, 0, W / 2, 0, 760);
    glow.addColorStop(0, "rgba(232,182,90,0.28)");
    glow.addColorStop(1, "rgba(232,182,90,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
    roundRect(ctx, { x: 24, y: 24, w: W - 48, h: H - 48, r: 48 });
    ctx.strokeStyle = "rgba(232,182,90,0.45)";
    ctx.lineWidth = 3;
    ctx.stroke();
}

function brand(ctx: Ctx, logo: HTMLImageElement | null, eyebrow: string) {
    if (logo) {
        ctx.save();
        roundRect(ctx, { x: PAD, y: PAD, w: 76, h: 76, r: 20 });
        ctx.clip();
        ctx.drawImage(logo, PAD, PAD, 76, 76);
        ctx.restore();
    }
    font(ctx, 34, 700, 8);
    ctx.fillStyle = "#fafafa";
    ctx.textBaseline = "middle";
    ctx.fillText("DEAL EMPIRE", PAD + (logo ? 100 : 0), PAD + 38);
    font(ctx, 28, 700, 5);
    ctx.fillStyle = GOLD;
    ctx.fillText(eyebrow, PAD, 550);
}

function title(ctx: Ctx, text: string, y: number) {
    let size = 78;
    font(ctx, size, 700, -1);
    while (size > 52 && ctx.measureText(text).width > W - PAD * 2) {
        size -= 2;
        font(ctx, size, 700, -1);
    }
    const lines = wrap(ctx, text, W - PAD * 2).slice(0, 2);
    ctx.fillStyle = "#fafafa";
    lines.forEach((line, i) => ctx.fillText(line, PAD, y + i * (size + 12)));
    return y + lines.length * (size + 12);
}

const GREEN = "#3fbf7a";
const RED = "#ef5350";

type TryState = "won" | "missed" | "unused";

const TRY_STYLE: Record<TryState, { fill: string; stroke: string; ink: string; size: number }> = {
    won: { fill: GREEN, stroke: GREEN, ink: "#0b0b0b", size: 56 },
    missed: { fill: "rgba(239,83,80,0.16)", stroke: "rgba(239,83,80,0.6)", ink: RED, size: 56 },
    unused: {
        fill: "rgba(255,255,255,0.06)",
        stroke: "rgba(255,255,255,0.12)",
        ink: MUTED,
        size: 40,
    },
};

function tryState(i: number, won: number | null, used: number): TryState {
    if (won === i + 1) return "won";
    return i < (won ?? used) ? "missed" : "unused";
}

function tries(ctx: Ctx, daily: DailyStatus, y: number) {
    const { used, max } = daily.attempts;
    const won = daily.solved ? (daily.solvedAttempt ?? used) : null;
    const size = 104;
    const gap = 18;
    ctx.textAlign = "center";
    for (let i = 0; i < max; i++) {
        const x = PAD + i * (size + gap);
        const state = tryState(i, won, used);
        const style = TRY_STYLE[state];
        roundRect(ctx, { x, y, w: size, h: size, r: 26 });
        ctx.fillStyle = style.fill;
        ctx.fill();
        ctx.strokeStyle = style.stroke;
        ctx.lineWidth = 3;
        ctx.stroke();
        font(ctx, style.size, 800);
        ctx.fillStyle = style.ink;
        const mark = { won: "✓", missed: "✕", unused: String(i + 1) }[state];
        ctx.fillText(mark, x + size / 2, y + size / 2 + 2);
    }
    ctx.textAlign = "left";
    font(ctx, 30, 600);
    ctx.fillStyle = "#e4e4e7";
    const caption = won ? `Solved on try ${won} of ${max}` : `Out of tries · ${max} of ${max} used`;
    ctx.fillText(caption, PAD + max * (size + gap) + 12, y + size / 2);
}

type Stat = { label: string; value: string; gold?: boolean };

function stats(ctx: Ctx, items: Stat[], y: number, coin: HTMLImageElement | null) {
    const gap = 20;
    const w = (W - PAD * 2 - gap * (items.length - 1)) / items.length;
    items.forEach((item, i) => {
        const x = PAD + i * (w + gap);
        roundRect(ctx, { x, y, w, h: 140, r: 28 });
        ctx.fillStyle = item.gold ? "rgba(232,182,90,0.12)" : "rgba(255,255,255,0.05)";
        ctx.fill();
        ctx.strokeStyle = item.gold ? "rgba(232,182,90,0.5)" : "rgba(255,255,255,0.1)";
        ctx.lineWidth = 2;
        ctx.stroke();
        font(ctx, 22, 700, 4);
        ctx.fillStyle = MUTED;
        ctx.fillText(item.label, x + 28, y + 40);
        font(ctx, 50, 800);
        ctx.fillStyle = item.gold ? GOLD : "#fafafa";
        const iconed = item.gold && coin;
        if (iconed) ctx.drawImage(coin, x + 26, y + 70, 48, 48);
        ctx.fillText(item.value, x + (iconed ? 84 : 28), y + 96);
    });
}

function moves(ctx: Ctx, labels: string[], y: number) {
    font(ctx, 22, 700, 4);
    ctx.fillStyle = MUTED;
    ctx.fillText("WINNING LINE", PAD, y);
    let x = PAD;
    const top = y + 30;
    font(ctx, 34, 700);
    labels.forEach((label, i) => {
        const w = ctx.measureText(label).width + 48;
        roundRect(ctx, { x, y: top, w, h: 72, r: 36 });
        ctx.fillStyle = "rgba(255,255,255,0.06)";
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.14)";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = "#fafafa";
        ctx.fillText(label, x + 24, top + 38);
        x += w;
        if (i < labels.length - 1) {
            ctx.fillStyle = GOLD;
            ctx.fillText("›", x + 14, top + 36);
            x += 44;
        }
    });
}

export async function drawShareCard(daily: DailyStatus, site: string): Promise<File | null> {
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    await document.fonts.ready;
    const [art, logo, coin] = await Promise.all([
        load(assetUrl("/illustrations/hero-felix-night.jpg")),
        load(assetUrl("/brand/logo-mark.png")),
        load(assetUrl("/coins/gold.png")),
    ]);
    const date = new Date(`${daily.day}T00:00:00Z`).toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
        timeZone: "UTC",
    });
    background(ctx, art);
    brand(ctx, logo, `DAILY DEAL #${daily.number} · ${date.toUpperCase()}`);

    ctx.textBaseline = "middle";
    let y = title(ctx, daily.solved ? headline(daily) : "💀 The deal won today", 640) + 6;

    tries(ctx, daily, y);
    y += 104 + 36;

    const items: Stat[] = [];
    if (daily.solved) items.push({ label: "TIME", value: stopwatch(daily.solvedMs ?? 0) });
    if (daily.coinsEarned)
        items.push({
            label: "COINS WON",
            value: `+${daily.coinsEarned.toLocaleString("en")}`,
            gold: true,
        });
    if (daily.streak.current > 0)
        items.push({
            label: "STREAK",
            value: `${daily.streak.current} ${daily.streak.current === 1 ? "day" : "days"}`,
        });
    if (items.length > 0) {
        stats(ctx, items, y, coin);
        y += 140 + 48;
    }

    const line = (daily.line ?? []).map((m) => MOVES[m]).filter((m): m is string => Boolean(m));
    if (line.length > 0) moves(ctx, line, y);

    font(ctx, 32, 600);
    ctx.fillStyle = MUTED;
    ctx.fillText("Can you beat it?", PAD, H - PAD - 10);
    ctx.fillStyle = GOLD;
    ctx.textAlign = "right";
    ctx.fillText(site, W - PAD, H - PAD - 10);
    ctx.textAlign = "left";

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    return blob
        ? new File([blob], `deal-empire-daily-${daily.number}.png`, { type: "image/png" })
        : null;
}
