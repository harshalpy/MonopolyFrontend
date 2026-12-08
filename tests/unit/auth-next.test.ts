import { describe, expect, it } from "vitest";
import { safeCallbackUrl, withNext } from "@/features/auth/auth-next";

const fromQuery = (query: string) => new URLSearchParams(query).get("next");

describe("safeCallbackUrl", () => {
    it("keeps same-origin relative paths", () => {
        expect(safeCallbackUrl("/room/CAX287")).toBe("/room/CAX287");
        expect(safeCallbackUrl("/play")).toBe("/play");
        expect(safeCallbackUrl("/play?notice=x#top")).toBe("/play?notice=x#top");
    });

    it("rejects absolute and protocol-relative URLs", () => {
        expect(safeCallbackUrl("https://evil.com")).toBe("/");
        expect(safeCallbackUrl("//evil.com")).toBe("/");
        expect(safeCallbackUrl("room/CAX287")).toBe("/");
        expect(safeCallbackUrl(null)).toBe("/");
        expect(safeCallbackUrl("")).toBe("/");
    });

    it("rejects backslashes anywhere, which browsers read as slashes", () => {
        expect(safeCallbackUrl("/\\evil.com")).toBe("/");
        expect(safeCallbackUrl("/play\\..\\evil")).toBe("/");
    });

    it("rejects tabs, newlines, and other control characters browsers strip", () => {
        expect(safeCallbackUrl("/\t/evil.com")).toBe("/");
        expect(safeCallbackUrl("/\n/evil.com")).toBe("/");
        expect(safeCallbackUrl("/\r/evil.com")).toBe("/");
        expect(safeCallbackUrl("/\u0000/evil.com")).toBe("/");
        expect(safeCallbackUrl("/play\u007f")).toBe("/");
    });

    it("rejects encoded control characters once searchParams decodes them", () => {
        expect(fromQuery("next=/%09/evil.com")).toBe("/\t/evil.com");
        expect(safeCallbackUrl(fromQuery("next=/%09/evil.com"))).toBe("/");
        expect(safeCallbackUrl(fromQuery("next=/%0A/evil.com"))).toBe("/");
        expect(safeCallbackUrl(fromQuery("next=/%5Cevil.com"))).toBe("/");
        expect(safeCallbackUrl(fromQuery("next=%2F%2Fevil.com"))).toBe("/");
    });

    it("uses the caller's fallback", () => {
        expect(safeCallbackUrl("//evil.com", "/play")).toBe("/play");
    });
});

describe("withNext", () => {
    it("omits next when returning home", () => {
        expect(withNext("/login", "/")).toBe("/login");
    });

    it("appends a safe next query", () => {
        expect(withNext("/signup", "/room/CAX287")).toBe("/signup?next=%2Froom%2FCAX287");
    });

    it("drops an unsafe next", () => {
        expect(withNext("/login", "/\t/evil.com")).toBe("/login");
    });
});
