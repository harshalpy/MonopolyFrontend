"use client";

import { cn } from "@/lib/utils";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { QrCodeIcon, LinkIcon, CheckIcon } from "lucide-react";
import {
    Dialog,
    DialogTitle,
    DialogHeader,
    DialogContent,
    DialogTrigger,
    DialogDescription,
} from "@/components/ui/dialog";

const inviteLink = (code: string) => `${window.location.origin}/room/${code}`;

const COPY_INVITE_CLASS =
    "h-12 w-full max-w-sm rounded-xl text-[0.95rem] font-semibold transition border border-gold/45 bg-gold/12 text-gold shadow-[0_0_32px_-12px_rgb(232_182_90/55%)] hover:border-gold/70 hover:bg-gold/18 hover:brightness-105 active:translate-y-px";

const COPY_INVITE_COPIED_CLASS =
    "border-emerald/50 bg-emerald/15 text-emerald shadow-[0_0_32px_-12px_rgb(79_174_138/50%)] hover:border-emerald/60 hover:bg-emerald/20";

export function CopyInviteLink({ code, className }: { code: string; className?: string }) {
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!copied) return;
        const id = window.setTimeout(() => setCopied(false), 2000);
        return () => window.clearTimeout(id);
    }, [copied]);

    async function copyLink() {
        await navigator.clipboard.writeText(inviteLink(code));
        setCopied(true);
    }

    return (
        <Button
            type="button"
            size="lg"
            className={cn(COPY_INVITE_CLASS, copied && COPY_INVITE_COPIED_CLASS, className)}
            onClick={() => void copyLink()}
        >
            {copied ? (
                <CheckIcon data-icon="inline-start" />
            ) : (
                <LinkIcon data-icon="inline-start" />
            )}
            {copied ? "Link copied" : "Copy invite link"}
        </Button>
    );
}

export function InviteQr({ code, className }: { code: string; className?: string }) {
    const [open, setOpen] = useState(false);
    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <button
                    type="button"
                    className={cn(
                        "inline-flex h-9 items-center gap-1.5 rounded-full border border-white/12 px-3.5 text-sm font-medium text-muted-foreground transition hover:border-gold/40 hover:text-foreground focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:outline-none",
                        className
                    )}
                >
                    <QrCodeIcon className="size-4" aria-hidden="true" />
                    Show QR code
                </button>
            </DialogTrigger>
            <DialogContent className="w-fit max-w-[calc(100vw-2rem)] gap-5 border-white/10 bg-[#0b0b0b]/95 backdrop-blur-xl sm:max-w-sm">
                <DialogHeader className="text-center sm:text-center">
                    <DialogTitle>Scan to join</DialogTitle>
                    <DialogDescription>
                        Room{" "}
                        <span className="font-mono tracking-widest text-foreground">{code}</span>
                    </DialogDescription>
                </DialogHeader>
                <div className="mx-auto rounded-2xl bg-white p-3 shadow-lg ring-1 ring-black/10">
                    <QRCodeSVG
                        value={inviteLink(code)}
                        size={184}
                        marginSize={0}
                        role="img"
                        aria-label={`QR code for the invite link to room ${code}`}
                    />
                </div>
            </DialogContent>
        </Dialog>
    );
}
