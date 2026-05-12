type SectionHeaderProps = {
    action?: React.ReactNode;
    description?: string;
    eyebrow?: string;
    title: string;
};

export function SectionHeader({
                                  action,
                                  description,
                                  eyebrow,
                                  title,
                              }: SectionHeaderProps) {
    return (
        <div className="mb-6 flex items-end justify-between gap-4">
            <div className="min-w-0 max-w-2xl space-y-2">
                {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
                <h2 className="text-2xl font-semibold leading-tight text-[var(--cds-text-primary)] sm:text-3xl">
                    {title}
                </h2>
                {description ? (
                    <p className="text-base leading-7 muted">{description}</p>
                ) : null}
            </div>
            {action ? <div className="shrink-0">{action}</div> : null}
        </div>
    );
}
