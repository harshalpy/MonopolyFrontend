import type { ReactNode } from "react";

export function HeaderBar({ children }: { children: ReactNode }) {
    return (
        <div className="flex h-16 w-full items-center gap-4 px-5 sm:px-8 xl:gap-6">{children}</div>
    );
}
