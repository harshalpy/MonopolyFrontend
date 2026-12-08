// @vitest-environment node
import { it, expect, describe } from "vitest";
import { realtimeOrigin } from "@/lib/config-urls";

describe("realtimeOrigin", () => {
    it("defaults to the local WebSocket gateway when unset or empty", () => {
        expect(realtimeOrigin(undefined)).toBe("ws://127.0.0.1:6061");
        expect(realtimeOrigin("")).toBe("ws://127.0.0.1:6061");
    });

    it("keeps only the origin of a ws(s) or http(s) URL", () => {
        expect(realtimeOrigin("wss://ws.dealempire.test/ws")).toBe("wss://ws.dealempire.test");
        expect(realtimeOrigin("https://ws.dealempire.test/ws")).toBe("https://ws.dealempire.test");
    });

    it("names the variable but not the value when it isn't a URL", () => {
        expect(() => realtimeOrigin("ftp://secret.example/ws")).toThrow(
            "Invalid environment configuration: REALTIME_URL must be an http(s) or ws(s) URL"
        );
        expect(() => realtimeOrigin("not a url")).not.toThrow(/not a url/);
        expect(() => realtimeOrigin("not a url")).toThrow(/REALTIME_URL/);
    });
});
