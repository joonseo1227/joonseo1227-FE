type PageHeaderProps = {
    action?: React.ReactNode;
    description?: string;
    eyebrow?: string;
    title: string;
};

export function PageHeader({
                               action,
                               description,
                               eyebrow,
                               title,
                           }: PageHeaderProps) {
    return (
        <header
            className="grid gap-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
            <div className="max-w-3xl space-y-5">
                {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
                <h1 className="text-4xl font-semibold leading-[1.08] text-[var(--cds-text-primary)] sm:text-5xl">
                    {title}
                </h1>
                {description ? (
                    <p className="max-w-2xl text-lg leading-8 muted">{description}</p>
                ) : null}
            </div>
            {action ? <div>{action}</div> : null}
        </header>
    );
}
