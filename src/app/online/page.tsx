import { pageMetadata } from "@/lib/seo";
import { getRoomOptions } from "@/services/game";
import { OnlineHub } from "@/features/online/online-hub";

export const metadata = pageMetadata({
    title: "Monopoly Deal multiplayer online free",
    description:
        "Play Monopoly Deal multiplayer online free in Deal Empire. Join open public rooms or matchmaking and race property sets against players worldwide.",
    path: "/online",
});

export default async function OnlinePage() {
    const options = await getRoomOptions();
    return <OnlineHub options={options} />;
}
