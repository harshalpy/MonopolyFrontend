import { Suspense } from "react";
import { notFound } from "next/navigation";
import { privateMetadata } from "@/lib/seo";
import { previewParams } from "@/features/dev/preview-params";
import { DevTablePreview } from "@/features/dev/dev-table-preview";

export const metadata = privateMetadata("Table preview");

type Search = Promise<Record<string, string | string[] | undefined>>;

async function Preview({ searchParams }: { searchParams: Search }) {
    return <DevTablePreview {...previewParams(await searchParams)} />;
}

export default function DevTablePage({ searchParams }: { searchParams: Search }) {
    if (process.env.NODE_ENV === "production") notFound();
    return (
        <Suspense fallback={null}>
            <Preview searchParams={searchParams} />
        </Suspense>
    );
}
