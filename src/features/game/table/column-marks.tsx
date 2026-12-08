import { cn } from "@/lib/utils";
import { LockIcon } from "lucide-react";

type ColumnMarksProps = {
    color: string | undefined;
    have: number;
    size: number;
    complete: boolean;
};

export function ColumnMarks({ color, have, size, complete }: ColumnMarksProps) {
    return (
        <div className="grid w-full justify-items-center gap-1">
            <span
                aria-hidden="true"
                style={{ backgroundColor: color }}
                className={cn(
                    "block rounded-full transition-all duration-300",
                    complete ? "h-0.5 w-full opacity-100" : "h-px w-2/3 opacity-60"
                )}
            />
            <span className="flex items-center gap-1">
                {complete ? (
                    <LockIcon className="size-2.5 text-success" aria-label="Locked" />
                ) : null}
                <span
                    role="img"
                    aria-label={`${Math.min(have, size)} of ${size} cards`}
                    className="flex gap-0.5"
                >
                    {Array.from({ length: size }, (_, i) => (
                        <span
                            key={i}
                            style={i < have ? { backgroundColor: color } : undefined}
                            className={cn(
                                "size-1.5 rounded-full",
                                i >= have && "ring-1 ring-white/35 ring-inset"
                            )}
                        />
                    ))}
                </span>
            </span>
        </div>
    );
}
