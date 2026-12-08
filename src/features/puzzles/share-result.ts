import { shareText } from "./puzzle-text";
import { drawShareCard } from "./share-card";
import type { DailyStatus } from "@/schemas/puzzles";

function download(file: File) {
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = file.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1_000);
}

async function copyPicture(drawing: Promise<File | null>) {
    if (typeof ClipboardItem === "undefined" || !navigator.clipboard?.write) return false;
    const png = drawing.then((file) => file ?? Promise.reject(new Error("No picture")));
    return navigator.clipboard.write([new ClipboardItem({ "image/png": png })]).then(
        () => true,
        () => false
    );
}

export async function shareResult(daily: DailyStatus): Promise<string | null> {
    const text = shareText(daily);
    const drawing = drawShareCard(daily, `${window.location.host}/daily`);
    const touch = window.matchMedia("(pointer: coarse)").matches;
    if (!touch && (await copyPicture(drawing))) return "Picture copied. Paste it anywhere.";
    const file = await drawing.catch(() => null);
    if (file && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text });
        return null;
    }
    if (!file && typeof navigator.share === "function") {
        await navigator.share({ text });
        return null;
    }
    if (file) download(file);
    const copied = await navigator.clipboard.writeText(text).then(
        () => true,
        () => false
    );
    if (file) return copied ? "Picture saved and text copied" : "Picture saved";
    if (!copied) throw new Error("Couldn't share or copy the result");
    return "Copied to clipboard";
}
