import { AssetImage } from "@/components/asset-image";

export function TableFelt() {
    return (
        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-[#050505]"
        >
            <AssetImage
                src="/illustrations/table-felt.webp"
                alt=""
                fill
                sizes="100vw"
                className="object-cover object-center opacity-70"
            />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_60%_at_50%_0%,rgb(232_182_90/10%),transparent_65%)]" />
            <div className="felt-texture absolute inset-0 opacity-[0.12]" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_50%,transparent_40%,rgb(0_0_0/60%)_100%)]" />
        </div>
    );
}
