import { env } from "@/lib/env";
import { assetLinks } from "@/lib/app-links";

export function GET() {
    return Response.json(assetLinks(env.ANDROID_SHA256_CERT_FINGERPRINTS));
}
