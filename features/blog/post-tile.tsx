import {ContentTile} from "@/components/ui/content-tile";

import type {PostListItem} from "@/lib/data/posts";
import {formatDate} from "@/lib/utils/date-format";

type PostTileProps = {
    post: PostListItem;
    priority?: boolean;
};

export function PostTile({post, priority = false}: PostTileProps) {
    return (
        <ContentTile
            description={post.excerpt}
            getTagHref={(tag) => `/blog/tags/${tag.slug}`}
            href={`/blog/${post.slug}`}
            imageUrl={post.coverImageUrl}
            meta={formatDate(post.publishedAt)}
            priority={priority}
            tags={post.tags}
            title={post.title}
            variant="post"
        />
    );
}
