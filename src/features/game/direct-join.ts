const KEY = "deal-empire.direct-join";

const keyFor = (code: string) => `${KEY}:${code.toUpperCase()}`;

export function allowDirectJoin(code: string) {
    try {
        sessionStorage.setItem(keyFor(code), "1");
    } catch {}
}

export function hasDirectJoin(code: string) {
    try {
        return sessionStorage.getItem(keyFor(code)) === "1";
    } catch {
        return false;
    }
}
