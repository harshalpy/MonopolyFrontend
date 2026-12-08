import { it, expect, describe } from "vitest";
import { scrubAnalyticsEvent } from "@/components/site-analytics";

describe("scrubAnalyticsEvent", () => {
    it("drops query strings so reset tokens never leave the browser", () => {
        const event = scrubAnalyticsEvent({
            type: "pageview",
            url: "https://dealempire.com/reset-password?token=secret#top",
        });
        expect(event.url).toBe("https://dealempire.com/reset-password");
    });

    it("reports room and player pages by route, not by code or id", () => {
        const sent = (url: string) => decodeURI(scrubAnalyticsEvent({ type: "pageview", url }).url);
        expect(sent("https://dealempire.com/room/ABC123")).toBe(
            "https://dealempire.com/room/[code]"
        );
        expect(sent("https://dealempire.com/players/42")).toBe(
            "https://dealempire.com/players/[id]"
        );
    });
});
