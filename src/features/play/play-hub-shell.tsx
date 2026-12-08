import { preload } from "react-dom";
import { BotIcon } from "lucide-react";
import type { ReactNode } from "react";
import { assetUrl } from "@/lib/asset-url";
import { AssetImage } from "@/components/asset-image";

const PLAY_LCP_SRC = assetUrl("/illustrations/modes/friends.jpg");
const PLAY_LCP_SIZES = "(min-width: 1024px) 700px, 100vw";

const PANEL =
    "rounded-[1.75rem] border border-white/10 bg-[#0b0b0b]/85 shadow-[0_40px_120px_-30px_rgb(0_0_0/90%)]";

// Discover the play-hub image before session / wallet resolve.
function preloadPlayLcp() {
    preload(PLAY_LCP_SRC, {
        as: "image",
        fetchPriority: "high",
        imageSizes: PLAY_LCP_SIZES,
    });
}

function PanelArt({
    src,
    eyebrow,
    title,
    id,
    className,
    priority = false,
}: {
    priority?: boolean;
    src: string;
    eyebrow: string;
    title: string;
    id: string;
    className: string;
}) {
    return (
        <div className="relative h-36 shrink-0 tall:h-52">
            <AssetImage
                src={src}
                alt=""
                fill
                priority={priority}
                fetchPriority={priority ? "high" : "auto"}
                sizes={priority ? PLAY_LCP_SIZES : "(min-width: 1024px) 380px, 100vw"}
                className={className}
            />
            <div
                aria-hidden="true"
                className="absolute inset-0 bg-linear-to-t from-[#0b0b0b] via-[#0b0b0b]/40 to-transparent"
            />
            <div className="absolute inset-x-7 bottom-4">
                <p className="text-[0.7rem] font-semibold tracking-[0.24em] text-gold uppercase">
                    {eyebrow}
                </p>
                <h2 id={id} className="text-3xl font-semibold tracking-tight">
                    {title}
                </h2>
            </div>
        </div>
    );
}

function FormSkeleton({ lines = 4 }: { lines?: number }) {
    return (
        <div className="grid animate-pulse gap-3" aria-hidden="true">
            {Array.from({ length: lines }, (_, i) => (
                <div
                    key={i}
                    className="h-10 rounded-xl bg-white/6"
                    style={{ width: `${88 - i * 8}%` }}
                />
            ))}
        </div>
    );
}

type PlayHubShellProps = {
    setsToWin?: number;
    cashToWin?: number;
    create: ReactNode;
    join: ReactNode;
    alert?: ReactNode;
};

export function PlayHubShell({ setsToWin, cashToWin, create, join, alert }: PlayHubShellProps) {
    preloadPlayLcp();
    return (
        <main className="relative isolate grid flex-1 content-center justify-items-center gap-5 px-5 py-6 tall:gap-8 tall:py-10">
            <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_55%_at_50%_0%,rgb(232_182_90/14%),transparent_70%)]"
            />
            <header className="mx-auto grid max-w-5xl gap-1.5 text-center tall:gap-2">
                <p className="text-[0.7rem] font-semibold tracking-[0.24em] text-gold uppercase">
                    Play
                </p>
                <h1 className="text-3xl font-semibold tracking-tight tall:text-4xl">
                    Take a seat at the table.
                </h1>
                <p className="text-muted-foreground">
                    {setsToWin != null && cashToWin != null
                        ? `Classic win: ${setsToWin} complete sets and ${cashToWin}M in the bank. Set your own goal when you create a room.`
                        : "New rooms open once the game server answers."}
                </p>
            </header>
            <div className="mx-auto grid w-full max-w-5xl gap-5 lg:grid-cols-[1.55fr_1fr]">
                {alert ? <div className="lg:col-span-2">{alert}</div> : null}
                <section aria-labelledby="create-title" className={`${PANEL} overflow-hidden`}>
                    <PanelArt
                        src={PLAY_LCP_SRC}
                        eyebrow="Your room"
                        title="Create a room"
                        id="create-title"
                        className="object-cover object-[50%_35%]"
                        priority
                    />
                    <div className="grid gap-4 p-6 tall:gap-6 tall:p-7">
                        <p className="flex items-start gap-2 text-sm text-muted-foreground">
                            <BotIcon
                                className="mt-0.5 size-4 shrink-0 text-emerald"
                                aria-hidden="true"
                            />
                            Pick the rules here. Once the room code appears, invite friends or fill
                            the empty seats with bots.
                        </p>
                        {create}
                    </div>
                </section>
                <section
                    aria-labelledby="join-title"
                    className={`${PANEL} flex flex-col overflow-hidden`}
                >
                    <PanelArt
                        src={assetUrl("/illustrations/modes/quick-match.jpg")}
                        eyebrow="Got a code?"
                        title="Join a room"
                        id="join-title"
                        className="object-cover object-[60%_40%]"
                    />
                    {join}
                </section>
            </div>
        </main>
    );
}

export function PlayHubFormSkeleton({ lines = 4 }: { lines?: number }) {
    return <FormSkeleton lines={lines} />;
}
