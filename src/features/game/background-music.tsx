"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { MusicIcon, Volume2Icon, Settings2Icon } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
    useRef,
    useState,
    useEffect,
    useContext,
    createContext,
    type ReactNode,
    type RefObject,
} from "react";

const MUSIC_SRC = "/audio/happy-beat.mp3";
const MUSIC_KEY = "deal-empire:music";
const SFX_KEY = "deal-empire:sfx";
const VOLUME = 0.5;

type AudioApi = {
    musicOn: boolean;
    sfxOn: boolean;
    toggleMusic: () => void;
    toggleSfx: () => void;
};

const AudioContext = createContext<AudioApi | null>(null);

function prefOn(key: string): boolean {
    if (typeof localStorage === "undefined") return true;
    return localStorage.getItem(key) !== "off";
}

export function sfxEnabled() {
    return prefOn(SFX_KEY);
}

type AudioRef = RefObject<HTMLAudioElement | null>;

function audioFor(ref: AudioRef) {
    if (ref.current) {
        ref.current.volume = VOLUME;
        return ref.current;
    }
    const audio = new Audio(MUSIC_SRC);
    audio.loop = true;
    audio.volume = VOLUME;
    ref.current = audio;
    return audio;
}

function stopAudio(ref: AudioRef) {
    const audio = ref.current;
    if (!audio) return;
    audio.pause();
    audio.src = "";
    ref.current = null;
}

export function BackgroundMusic({ children }: { children?: ReactNode }) {
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const [musicOn, setMusicOn] = useState(() => prefOn(MUSIC_KEY));
    const [sfxOn, setSfxOn] = useState(() => prefOn(SFX_KEY));

    useEffect(() => {
        const onGesture = (event: Event) => {
            if (!prefOn(MUSIC_KEY)) return;
            if (event.target instanceof Element && event.target.closest("[data-music-toggle]"))
                return;
            const audio = audioFor(audioRef);
            audio.volume = VOLUME;
            if (audio.paused) void audio.play().catch(() => undefined);
        };
        window.addEventListener("pointerdown", onGesture);
        window.addEventListener("keydown", onGesture);
        return () => {
            window.removeEventListener("pointerdown", onGesture);
            window.removeEventListener("keydown", onGesture);
            stopAudio(audioRef);
        };
    }, []);

    const toggleMusic = () => {
        if (musicOn) {
            audioRef.current?.pause();
            setMusicOn(false);
            localStorage.setItem(MUSIC_KEY, "off");
            return;
        }
        const audio = audioFor(audioRef);
        audio.volume = VOLUME;
        void audio.play().then(() => {
            setMusicOn(true);
            localStorage.setItem(MUSIC_KEY, "on");
        });
    };

    const toggleSfx = () => {
        const next = !sfxOn;
        setSfxOn(next);
        localStorage.setItem(SFX_KEY, next ? "on" : "off");
    };

    return (
        <AudioContext.Provider value={{ musicOn, sfxOn, toggleMusic, toggleSfx }}>
            {children}
        </AudioContext.Provider>
    );
}

export function AudioSettings({ className }: { className?: string }) {
    const audio = useContext(AudioContext);
    if (!audio) return null;
    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button
                    data-music-toggle
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    aria-label="Audio settings"
                    title="Audio settings"
                    className={cn(
                        "size-8 shrink-0 rounded-full border-white/10 bg-black/40 text-muted-foreground hover:bg-black/55 hover:text-foreground",
                        className
                    )}
                >
                    <Settings2Icon />
                </Button>
            </PopoverTrigger>
            <PopoverContent
                align="start"
                className="w-56 border border-white/10 bg-[#0b0b0b]/95 p-2 backdrop-blur-xl"
            >
                <p className="px-2 pt-1 pb-1.5 text-[0.65rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                    Audio
                </p>
                <AudioRow
                    icon={<MusicIcon />}
                    label="Music"
                    on={audio.musicOn}
                    onToggle={audio.toggleMusic}
                />
                <AudioRow
                    icon={<Volume2Icon />}
                    label="Sound effects"
                    on={audio.sfxOn}
                    onToggle={audio.toggleSfx}
                />
            </PopoverContent>
        </Popover>
    );
}

function AudioRow({
    icon,
    label,
    on,
    onToggle,
}: {
    icon: ReactNode;
    label: string;
    on: boolean;
    onToggle: () => void;
}) {
    return (
        <button
            type="button"
            data-music-toggle
            role="switch"
            aria-checked={on}
            onClick={onToggle}
            className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left text-sm transition hover:bg-white/5 focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:outline-none"
        >
            <span className="grid size-7 shrink-0 place-items-center rounded-md bg-white/[0.04] text-gold [&_svg]:size-3.5">
                {icon}
            </span>
            <span className="min-w-0 flex-1 font-medium">{label}</span>
            <span
                aria-hidden="true"
                className={cn(
                    "relative h-5 w-9 shrink-0 rounded-full transition-colors",
                    on ? "bg-gold" : "bg-white/15"
                )}
            >
                <span
                    className={cn(
                        "absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow transition-transform",
                        on && "translate-x-4"
                    )}
                />
            </span>
        </button>
    );
}
