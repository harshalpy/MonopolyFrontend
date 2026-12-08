const MAX_BYTES = 10 * 1024 * 1024;

export function assertAvatarFile(file: File): void {
    if (!file.type.startsWith("image/")) {
        throw new Error("Choose a JPEG, PNG, or WebP photo.");
    }
    const type = file.type.toLowerCase();
    if (
        type !== "image/jpeg" &&
        type !== "image/jpg" &&
        type !== "image/png" &&
        type !== "image/webp"
    ) {
        throw new Error("Choose a JPEG, PNG, or WebP photo.");
    }
    if (file.size > MAX_BYTES) {
        throw new Error("Keep the photo under 10 MB.");
    }
}
