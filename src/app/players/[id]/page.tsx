import { Suspense } from "react";
import { Loader2Icon } from "lucide-react";
import { notFound } from "next/navigation";
import { privateMetadata } from "@/lib/seo";
import { PlayerProfile } from "@/features/profile/profile-screen";

export const metadata = privateMetadata("Player");

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function Player({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    if (!UUID.test(id)) notFound();
    return <PlayerProfile id={id} />;
}

export default function PlayerPage({ params }: { params: Promise<{ id: string }> }) {
    return (
        <Suspense
            fallback={
                <main className="grid flex-1 place-items-center">
                    <Loader2Icon className="size-8 animate-spin text-gold" aria-label="Loading" />
                </main>
            }
        >
            <Player params={params} />
        </Suspense>
    );
}
