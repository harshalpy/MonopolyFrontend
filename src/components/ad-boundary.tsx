"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { isAdPage, ADSENSE_SCRIPT_URL } from "@/lib/ad-pages";

export function AdBoundary() {
    const pathname = usePathname();
    useEffect(() => {
        if (isAdPage(pathname)) return;
        if (document.querySelector(`script[src^="${ADSENSE_SCRIPT_URL}"]`))
            window.location.reload();
    }, [pathname]);
    return null;
}
