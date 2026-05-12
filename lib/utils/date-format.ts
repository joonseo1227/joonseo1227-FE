export function formatDate(value: string): string {
    return new Intl.DateTimeFormat("ko-KR", {
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(new Date(value));
}

export function formatMonth(value: string): string {
    return new Intl.DateTimeFormat("ko-KR", {
        month: "long",
        year: "numeric",
    }).format(new Date(value));
}
