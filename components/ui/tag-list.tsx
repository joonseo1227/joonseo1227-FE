import {TagGroup} from "@/components/ui/tag-group";

import type {TagItem} from "@/lib/data/tags";

type TagListProps = {
    activeSlug?: string;
    getHref?: (tag: TagItem) => string;
    tags: TagItem[];
};

export function TagList({activeSlug, getHref, tags}: TagListProps) {
    return <TagGroup activeSlug={activeSlug} getHref={getHref} tags={tags}/>;
}
