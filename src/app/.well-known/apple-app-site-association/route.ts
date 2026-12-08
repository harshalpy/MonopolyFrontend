import { env } from "@/lib/env";
import { appleAppSiteAssociation } from "@/lib/app-links";

export function GET() {
    return Response.json(appleAppSiteAssociation(env.APPLE_TEAM_ID));
}
