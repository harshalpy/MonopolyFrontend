import type { ReactNode } from "react";
import { HubSessionGate } from "./hub-session";
import { JoinRoomForm } from "./join-room-form";
import type { RoomOptions } from "@/schemas/game";
import type { SocialProvider } from "@/schemas/auth";
import { PlayHubShell, PlayHubFormSkeleton } from "./play-hub-shell";
import { HubErrorAlert, HubCreateForm, HubErrorProvider } from "./hub-errors";

type PlayHubProps = {
    options: RoomOptions | null;
    providers: readonly SocialProvider[];
    notice?: string | null;
    noticeKey?: string;
};

export function PlayHub({ options, providers, notice = null, noticeKey }: PlayHubProps) {
    const shell = (body: { create: ReactNode; join: ReactNode; alert?: ReactNode }) => (
        <PlayHubShell
            setsToWin={options?.setsToWin.default}
            cashToWin={options?.cashToWin.default}
            create={body.create}
            join={body.join}
            alert={body.alert}
        />
    );

    return (
        <HubSessionGate
            providers={providers}
            pendingShell={shell({
                create: <PlayHubFormSkeleton lines={5} />,
                join: (
                    <div className="grid flex-1 content-start gap-4 p-6 tall:p-7">
                        <PlayHubFormSkeleton lines={3} />
                    </div>
                ),
            })}
        >
            <HubErrorProvider key={noticeKey} notice={notice}>
                {shell({
                    create: options ? (
                        <HubCreateForm options={options} />
                    ) : (
                        <p role="status" className="text-sm text-muted-foreground">
                            Opening a room needs the game server, which isn&apos;t answering. Try
                            again in a minute.
                        </p>
                    ),
                    join: <JoinRoomForm />,
                    alert: <HubErrorAlert />,
                })}
            </HubErrorProvider>
        </HubSessionGate>
    );
}
