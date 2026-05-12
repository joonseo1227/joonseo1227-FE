import Image from "next/image";

import {cn} from "@/lib/utils/class-name";

type ContentCoverProps = {
    className?: string;
    imageUrl: string | null;
    priority?: boolean;
    sizes?: string;
    title: string;
};

export function ContentCover({
                                 className,
                                 imageUrl,
                                 priority = false,
                                 sizes = "(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw",
                                 title,
                             }: ContentCoverProps) {
    if (!imageUrl) {
        return (
            <div
                aria-label={`${title} 커버 이미지 자리`}
                className={cn(
                    "flex aspect-[16/9] items-end overflow-hidden border border-dashed border-[var(--cds-border-strong)] bg-[var(--cds-layer-accent)] p-4 text-sm helper",
                    className,
                )}
                role="img"
            >
                커버 이미지 없음
            </div>
        );
    }

    return (
        <div
            className={cn(
                "relative aspect-[16/9] w-full overflow-hidden border border-[var(--cds-border-subtle)] bg-[var(--cds-layer)]",
                className,
            )}
        >
            <Image
                alt={`${title} 커버 이미지`}
                fill
                fetchPriority={priority ? "high" : "auto"}
                loading={priority ? "eager" : "lazy"}
                sizes={sizes}
                src={imageUrl}
                style={{objectFit: "cover"}}
                unoptimized
            />
        </div>
    );
}
