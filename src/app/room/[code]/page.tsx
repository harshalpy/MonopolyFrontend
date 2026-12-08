import { Suspense } from "react";
import { Loader2Icon } from "lucide-react";
import { notFound } from "next/navigation";
import { privateMetadata } from "@/lib/seo";
import { getSocialProviders } from "@/services/auth";
import { RoomScreen } from "@/features/game/room-screen";
import { CatalogueProvider } from "@/features/game/catalogue-context";
import { requireCatalogue, requireRoomOptions } from "@/services/game";

export const metadata = privateMetadata("Room");

const ROOM_CODE = /^[A-Z0-9]{6}$/i;

async function Room({ params }: { params: Promise<{ code: string }> }) {
    const { code } = await params;
    if (!ROOM_CODE.test(code)) notFound();
    const [catalogue, options, providers] = await Promise.all([
        requireCatalogue(),
        requireRoomOptions(),
        getSocialProviders(),
    ]);
    return (
        <CatalogueProvider catalogue={catalogue}>
            <RoomScreen code={code.toUpperCase()} options={options} providers={providers} />
        </CatalogueProvider>
    );
}

export default function RoomPage({ params }: { params: Promise<{ code: string }> }) {
    return (
        <Suspense
            fallback={
                <main className="grid flex-1 place-items-center">
                    <Loader2Icon className="size-8 animate-spin text-gold" aria-label="Loading" />
                </main>
            }
        >
            <Room params={params} />
        </Suspense>
    );
}
