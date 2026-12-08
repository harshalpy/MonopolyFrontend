import { ADSENSE_CLIENT, ADSENSE_SCRIPT_URL } from "@/lib/ad-pages";

export default function MarketingLayout({ children }: LayoutProps<"/">) {
    return (
        <>
            {ADSENSE_CLIENT ? (
                <script
                    async
                    src={`${ADSENSE_SCRIPT_URL}?client=${ADSENSE_CLIENT}`}
                    crossOrigin="anonymous"
                />
            ) : null}
            {children}
        </>
    );
}
