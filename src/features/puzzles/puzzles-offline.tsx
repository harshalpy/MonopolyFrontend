import type { ReactNode } from "react";
import { CloudOffIcon } from "lucide-react";
import { PuzzleFrame } from "./puzzle-frame";
import { StatusCard, RetryButton } from "./status-card";

export function PuzzlesOffline({ intro, what }: { intro: ReactNode; what: string }) {
    return (
        <PuzzleFrame intro={intro}>
            <StatusCard role="status">
                <CloudOffIcon className="size-8 text-muted-foreground" aria-hidden="true" />
                <p className="text-lg font-semibold">{what} can&apos;t load right now</p>
                <p className="text-muted-foreground">
                    The game server isn&apos;t answering. Give it a minute, then try again.
                </p>
                <RetryButton />
            </StatusCard>
        </PuzzleFrame>
    );
}
