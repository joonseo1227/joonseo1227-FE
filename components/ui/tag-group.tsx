import {TagOverflow} from "@/components/ui/tag-overflow";
import {TagLink} from "@/components/ui/tag-link";

import type {TagItem} from "@/lib/data/tags";
import {cn} from "@/lib/utils/class-name";

type TagGroupProps = {
    activeSlug?: string;
    className?: string;
    getHref?: (tag: TagItem) => string;
    limit?: number;
    showOverflowCount?: boolean;
    tags: TagItem[];
};

export function TagGroup({
                             activeSlug,
                             className,
                             getHref,
                             limit,
                             showOverflowCount = false,
                             tags,
                         }: TagGroupProps) {
    if (tags.length === 0) {
        return null;
    }

    const visibleTags = typeof limit === "number" ? tags.slice(0, limit) : tags;
    const hiddenTags = typeof limit === "number" ? tags.slice(limit) : [];
    const hiddenCount = tags.length - visibleTags.length;
    const renderTag = (tag: TagItem) =>
        getHref ? (
            <TagLink
                active={tag.slug === activeSlug}
                href={getHref(tag)}
                tag={tag}
            />
        ) : (
            <span className="tag-link">{tag.name}</span>
        );

    return (
        <ul className={cn("tag-group flex flex-wrap gap-2", className)}>
            {visibleTags.map((tag) => (
                <li key={tag.slug}>
                    {renderTag(tag)}
                </li>
            ))}
            {showOverflowCount && hiddenCount > 0 ? (
                <TagOverflow count={hiddenCount}>
                    {hiddenTags.map((tag) => (
                        <li key={tag.slug}>
                            {renderTag(tag)}
                        </li>
                    ))}
                </TagOverflow>
            ) : null}
        </ul>
    );
}
