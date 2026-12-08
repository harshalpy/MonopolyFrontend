"use client";

import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { assertAvatarFile } from "./resize-avatar";
import { FormField } from "@/features/auth/form-field";
import { PlayerAvatar } from "@/components/player-avatar";
import { safeCallbackUrl } from "@/features/auth/auth-next";
import { removeAvatar, uploadAvatar } from "./upload-avatar";
import { PRIMARY_BUTTON } from "@/features/auth/auth-styles";
import { FormSkeleton } from "@/features/auth/form-skeleton";
import { useRouter, useSearchParams } from "next/navigation";
import { authErrorMessage } from "@/features/auth/auth-errors";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useEffect, useRef, useState, type FormEvent, type ChangeEvent } from "react";
import { UserIcon, Loader2Icon, CircleAlertIcon, CameraIcon, Trash2Icon } from "lucide-react";

async function savePhoto(file: File | null, remove: boolean) {
    if (file) await uploadAvatar(file);
    else if (remove) await removeAvatar();
    else return false;
    return true;
}

export function AccountSettings() {
    const router = useRouter();
    const afterSave = safeCallbackUrl(useSearchParams().get("next"), "/play");
    const { data: session, isPending, refetch } = authClient.useSession();
    const fileInput = useRef<HTMLInputElement>(null);
    const [error, setError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [preview, setPreview] = useState<string | null>(null);
    const [pendingFile, setPendingFile] = useState<File | null>(null);
    const [removePhoto, setRemovePhoto] = useState(false);
    const [newsletter, setNewsletter] = useState<boolean | null>(null);

    useEffect(() => {
        if (!preview?.startsWith("blob:")) return;
        return () => URL.revokeObjectURL(preview);
    }, [preview]);

    if (isPending) return <FormSkeleton />;
    if (!session) {
        return (
            <div className="grid gap-4 text-center">
                <p className="text-muted-foreground">Log in to change your account settings.</p>
                <Button size="lg" className={PRIMARY_BUTTON} asChild>
                    <Link href="/login?next=%2Fsettings">Log in</Link>
                </Button>
            </div>
        );
    }

    const shownImage = preview ?? (removePhoto ? null : session.user.image);
    const newsletterOn = newsletter ?? session.user.newsletterConsent === true;

    function onPickPhoto(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;
        setError(null);
        try {
            assertAvatarFile(file);
            setPendingFile(file);
            setPreview(URL.createObjectURL(file));
            setRemovePhoto(false);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Couldn't read that photo.");
        }
    }

    async function onSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const name = String(new FormData(event.currentTarget).get("name")).trim();
        setSaving(true);
        setError(null);
        try {
            const photoChanged = await savePhoto(pendingFile, removePhoto);
            const { error } = await authClient.updateUser({
                name,
                newsletterConsent: newsletterOn,
            });
            if (error) {
                setError(authErrorMessage(error));
                setSaving(false);
                return;
            }
            if (photoChanged) await refetch({ query: { disableCookieCache: true } });
            router.push(afterSave);
            router.refresh();
        } catch (err) {
            setSaving(false);
            setError(err instanceof Error ? err.message : "Couldn't save your changes.");
        }
    }

    return (
        <form onSubmit={(event) => void onSubmit(event)} className="grid gap-5">
            {error ? (
                <Alert variant="destructive">
                    <CircleAlertIcon />
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            ) : null}

            <div className="flex items-center gap-4">
                <div className="shrink-0 rounded-2xl border border-gold/40 bg-white/[0.04] p-1.5 shadow-[inset_0_1px_0_rgb(255_255_255/8%)]">
                    <PlayerAvatar
                        name={session.user.name}
                        image={shownImage}
                        size={64}
                        initials={2}
                        className="size-16 rounded-xl text-sm font-medium ring-1 ring-white/10"
                        fallbackClassName="bg-muted text-muted-foreground"
                    />
                </div>
                <div className="grid min-w-0 flex-1 gap-2">
                    <p className="text-sm font-medium">Profile photo</p>
                    <p className="text-xs text-muted-foreground">
                        JPEG, PNG, or WebP up to 10 MB. We resize it for the table.
                    </p>
                    <div className="flex flex-wrap gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="rounded-lg border-white/15"
                            onClick={() => fileInput.current?.click()}
                        >
                            <CameraIcon data-icon="inline-start" />
                            {shownImage ? "Change photo" : "Upload photo"}
                        </Button>
                        {shownImage ? (
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="rounded-lg text-muted-foreground"
                                onClick={() => {
                                    setPendingFile(null);
                                    setPreview(null);
                                    setRemovePhoto(true);
                                }}
                            >
                                <Trash2Icon data-icon="inline-start" />
                                Remove
                            </Button>
                        ) : null}
                    </div>
                    <input
                        ref={fileInput}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        onChange={onPickPhoto}
                    />
                </div>
            </div>

            <FormField
                id="name"
                icon={UserIcon}
                label="Display name"
                autoComplete="nickname"
                defaultValue={session.user.name}
                maxLength={32}
                required
                onChange={() => setError(null)}
                hint={<span className="text-xs text-muted-foreground">Up to 32 characters</span>}
            />
            <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" value={session.user.email} readOnly disabled className="h-11" />
            </div>
            <label className="flex items-start gap-3 text-sm leading-snug text-muted-foreground">
                <input
                    id="newsletter"
                    name="newsletter"
                    type="checkbox"
                    checked={newsletterOn}
                    onChange={(event) => setNewsletter(event.target.checked)}
                    className="mt-0.5 size-4 shrink-0 rounded border border-input accent-primary"
                />
                <span>Email me news and tips about Deal Empire.</span>
            </label>
            <Button type="submit" size="lg" className={PRIMARY_BUTTON} disabled={saving}>
                {saving ? <Loader2Icon className="animate-spin" aria-hidden="true" /> : null}
                Save changes
            </Button>
        </form>
    );
}
