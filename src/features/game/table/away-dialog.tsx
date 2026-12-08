"use client";

import { cn } from "@/lib/utils";
import { MoonIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PRIMARY_BUTTON } from "@/features/auth/auth-styles";
import {
    Dialog,
    DialogTitle,
    DialogHeader,
    DialogContent,
    DialogDescription,
} from "@/components/ui/dialog";

export function AwayDialog({ open, onBack }: { open: boolean; onBack: () => void }) {
    return (
        <Dialog open={open} onOpenChange={(next) => (next ? undefined : onBack())}>
            <DialogContent
                showCloseButton={false}
                className="max-w-sm gap-6 border-gold/30 bg-[#0b0b0b]/95 text-center backdrop-blur-xl sm:max-w-sm"
            >
                <span className="mx-auto grid size-16 place-items-center rounded-full bg-gold/10 text-gold ring-1 ring-gold/30">
                    <MoonIcon className="size-8" aria-hidden="true" />
                </span>
                <DialogHeader className="items-center text-center sm:text-center">
                    <DialogTitle className="text-2xl">You’re Away</DialogTitle>
                    <DialogDescription>
                        A bot played for you while you were gone. Come back to take your seat again.
                    </DialogDescription>
                </DialogHeader>
                <Button className={cn(PRIMARY_BUTTON, "h-12")} onClick={onBack} autoFocus>
                    I’m back
                </Button>
            </DialogContent>
        </Dialog>
    );
}
