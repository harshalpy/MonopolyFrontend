import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PRIMARY_BUTTON } from "@/features/auth/auth-styles";

export default function NotFound() {
    return (
        <main className="grid flex-1 place-items-center px-6 py-16 text-center">
            <div className="grid max-w-md gap-4">
                <p className="text-xs font-semibold tracking-[0.24em] text-gold uppercase">404</p>
                <h1 className="text-3xl font-semibold tracking-tight">This deal fell through.</h1>
                <p className="text-muted-foreground">
                    The page you&apos;re after doesn&apos;t exist, or the room has closed.
                </p>
                <Button asChild className={PRIMARY_BUTTON}>
                    <Link href="/">Back to the table</Link>
                </Button>
            </div>
        </main>
    );
}
