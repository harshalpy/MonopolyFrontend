type PageHeadingProps = {
    id: string;
    eyebrow: string;
    title: string;
    description?: string;
};

export function PageHeading({ id, eyebrow, title, description }: PageHeadingProps) {
    return (
        <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.24em] text-gold uppercase">{eyebrow}</p>
            <h1
                id={id}
                className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl lg:text-5xl"
            >
                {title}
            </h1>
            {description ? (
                <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{description}</p>
            ) : null}
        </div>
    );
}
