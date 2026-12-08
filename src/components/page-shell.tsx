import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type PageShellProps = {
    children: ReactNode;
    align?: "center" | "top";
};

export function PageShell({ children, align = "center" }: PageShellProps) {
    return (
        <main
            className={cn(
                "relative isolate flex flex-1 flex-col",
                align === "center" ? "justify-center" : "justify-start"
            )}
        >
            <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 -z-10 h-96 bg-[radial-gradient(ellipse_at_50%_0%,rgb(232_182_90/12%),transparent_65%)]"
            />
            <div
                className={cn(
                    "site-container px-5 sm:px-8",
                    align === "center"
                        ? "py-10"
                        : "flex flex-1 flex-col pt-5 pb-3 tall:pt-10 tall:pb-8"
                )}
            >
                {children}
            </div>
        </main>
    );
}
