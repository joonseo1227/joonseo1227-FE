import {ContentCover} from "@/components/ui/content-cover";
import {IntentPrefetchLink} from "@/components/ui/intent-prefetch-link";
import {TagGroup} from "@/components/ui/tag-group";

import type {TagItem} from "@/lib/data/tags";

type ContentTileVariant = "post" | "work";

type ContentTileProps = {
    description: string;
    getTagHref: (tag: TagItem) => string;
    href: string;
    imageUrl: string | null;
    meta: string;
    priority?: boolean;
    tags: TagItem[];
    title: string;
    variant: ContentTileVariant;
};

export function ContentTile({
                                description,
                                getTagHref,
                                href,
                                imageUrl,
                                meta,
                                priority = false,
                                tags,
                                title,
                                variant,
                            }: ContentTileProps) {
    const isWork = variant === "work";
    const hasImage = Boolean(imageUrl);
    const articleClassName = isWork
        ? "group flex h-full flex-col"
        : "tile-surface group flex h-full flex-col overflow-hidden";
    const contentClassName = isWork
        ? "flex flex-1 flex-col gap-4 pt-4"
        : "flex flex-1 flex-col gap-5 p-5";
    const tagLimit = isWork ? 3 : undefined;

    return (
        <article className={articleClassName}>
            {isWork && hasImage ? (
                <IntentPrefetchLink aria-label={title} className="block" href={href}>
                    <ContentCover
                        imageUrl={imageUrl}
                        priority={priority}
                        title={title}
                    />
                </IntentPrefetchLink>
            ) : null}

            <div className={contentClassName}>
                <div className="space-y-3">
                    <p className="text-sm helper">{meta}</p>
                    <h2 className="text-xl font-semibold leading-snug text-[var(--cds-text-primary)]">
                        <IntentPrefetchLink className="hover:underline" href={href}>
                            {title}
                        </IntentPrefetchLink>
                    </h2>
                    <p className="text-sm leading-6 muted">{description}</p>
                </div>

                {!isWork && hasImage ? (
                    <IntentPrefetchLink aria-label={title} className="mt-auto block" href={href}>
                        <ContentCover imageUrl={imageUrl} priority={priority} title={title}/>
                    </IntentPrefetchLink>
                ) : null}

                <div className={isWork ? "mt-auto" : undefined}>
                    <TagGroup
                        getHref={getTagHref}
                        limit={tagLimit}
                        showOverflowCount={isWork}
                        tags={tags}
                    />
                </div>
            </div>
        </article>
    );
}
