export function FormSkeleton({ fields = 2 }: { fields?: number }) {
    return (
        <div className="grid animate-pulse gap-4" aria-busy="true" aria-label="Loading">
            {Array.from({ length: fields }, (_, index) => (
                <div key={index} className="grid gap-2">
                    <div className="h-4 w-20 rounded bg-muted" />
                    <div className="h-11 rounded-md bg-muted" />
                </div>
            ))}
            <div className="mt-1 h-11 rounded-md bg-muted" />
        </div>
    );
}
