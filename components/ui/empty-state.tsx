type EmptyStateProps = {
    message: string;
    title: string;
};

export function EmptyState({message, title}: EmptyStateProps) {
    return (
        <div className="surface px-5 py-8">
            <p className="font-semibold text-[var(--cds-text-primary)]">{title}</p>
            <p className="mt-2 text-sm leading-6 muted">{message}</p>
        </div>
    );
}
