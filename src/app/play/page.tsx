import { pageMetadata } from "@/lib/seo";
import { getRoomOptions } from "@/services/game";
import { PlayHub } from "@/features/play/play-hub";
import { getSocialProviders } from "@/services/auth";

export const metadata = pageMetadata({
    title: "Play Monopoly Deal online free",
    description:
        "Play Monopoly Deal online free in Deal Empire - browser multiplayer with bots, private friend rooms, or live tables. No download. Start a match in seconds.",
    path: "/play",
});

export default async function PlayPage() {
    const [options, providers] = await Promise.all([getRoomOptions(), getSocialProviders()]);
    return <PlayHub options={options} providers={providers} />;
}
