import { z } from "zod";
import { ApiError, call } from "@/lib/api/client";

const MAX_BYTES = 10 * 1024 * 1024;
const PUT_TIMEOUT_MS = 60_000;

const slotSchema = z.object({
    uploadUrl: z.string().min(1),
    headers: z.record(z.string(), z.string()),
    key: z.string().min(1),
    maxBytes: z.number().int().positive(),
    expiresIn: z.number().int().positive(),
});

const responseSchema = z.object({ image: z.string().nullable() });

function contentTypeOf(file: File): "image/jpeg" | "image/png" | "image/webp" {
    const type = file.type.toLowerCase();
    if (type === "image/jpeg" || type === "image/jpg") return "image/jpeg";
    if (type === "image/png") return "image/png";
    if (type === "image/webp") return "image/webp";
    throw new Error("Choose a JPEG, PNG, or WebP photo.");
}

async function putFile(
    slot: z.infer<typeof slotSchema>,
    file: File,
    contentType: string
): Promise<void> {
    const headers: Record<string, string> = { ...slot.headers, "Content-Type": contentType };
    const res = await fetch(slot.uploadUrl, {
        method: "PUT",
        headers,
        body: file,
        credentials: slot.uploadUrl.startsWith("http") ? "omit" : "include",
        signal: AbortSignal.timeout(PUT_TIMEOUT_MS),
    }).catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "TimeoutError") {
            throw new ApiError("The upload took too long. Try again.", 0, "TIMEOUT");
        }
        throw new ApiError("Couldn't upload that photo. Check your connection.", 0, "NETWORK");
    });
    if (!res.ok) {
        throw new ApiError("Couldn't upload that photo.", res.status, "UPLOAD_FAILED");
    }
}

export async function uploadAvatar(file: File): Promise<string> {
    if (file.size > MAX_BYTES) throw new Error("Keep the photo under 10 MB.");
    const contentType = contentTypeOf(file);
    const slot = await call("/api/v1/me/avatar/upload", slotSchema, { contentType });
    if (file.size > slot.maxBytes) throw new Error("Keep the photo under 10 MB.");
    await putFile(slot, file, contentType);
    const { image } = await call("/api/v1/me/avatar/complete", responseSchema, { key: slot.key });
    if (!image) throw new Error("Couldn't upload that photo.");
    return image;
}

export async function removeAvatar(): Promise<void> {
    await call("/api/v1/me/avatar", responseSchema, {}, "DELETE");
}
