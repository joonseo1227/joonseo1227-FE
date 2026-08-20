import {ContentCardTransition} from "@/components/ui/content-card-transition";
import {ContentCover} from "@/components/ui/content-cover";
import {IntentPrefetchLink} from "@/components/ui/intent-prefetch-link";
import {TagGroup} from "@/components/ui/tag-group";

import type {PostListItem as PostListItemData} from "@/lib/data/posts";
import {formatDate} from "@/lib/utils/date-format";

type PostListItemProps = {
    post: PostListItemData;
    priority?: boolean;
};

export function PostListItem({post, priority = false}: PostListItemProps) {
    const href = `/blog/${post.slug}`;
    const hasCoverImage = Boolean(post.coverImageUrl);

    return (
        <ContentCardTransition name={`post-list-item-${post.slug}`}>
            <article
                className={
                    hasCoverImage
                        ? "grid gap-4 py-5 md:grid-cols-[minmax(0,1fr)_minmax(180px,240px)] md:items-start md:gap-5 md:py-6"
                        : "grid gap-4 py-5 md:py-6"
                }
            >
                <div className="min-w-0 space-y-3 md:col-start-1 md:row-start-1">
                    <p className="text-sm helper">{formatDate(post.publishedAt)}</p>
                    <h2 className="overflow-hidden text-lg font-semibold leading-snug text-[var(--cds-text-primary)] [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:2] md:block md:text-xl md:[-webkit-line-clamp:unset]">
                        <IntentPrefetchLink className="hover:underline" href={href}>
                            {post.title}
                        </IntentPrefetchLink>
                    </h2>
                    <p className="max-w-3xl overflow-hidden text-sm leading-6 muted [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:2] md:block md:[-webkit-line-clamp:unset]">
                        {post.excerpt}
                    </p>
                    <div className="md:hidden">
                        <TagGroup
                            getHref={(tag) => `/blog/tags/${tag.slug}`}
                            limit={3}
                            showOverflowCount
                            tags={post.tags}
                        />
                    </div>
                    <div className="hidden md:block">
                        <TagGroup
                            getHref={(tag) => `/blog/tags/${tag.slug}`}
                            tags={post.tags}
                        />
                    </div>
                </div>

                {hasCoverImage ? (
                    <IntentPrefetchLink
                        aria-label={post.title}
                        className="order-first block md:order-none md:col-start-2 md:row-start-1"
                        href={href}
                    >
                        <ContentCover
                            imageUrl={post.coverImageUrl}
                            priority={priority}
                            sizes="(max-width: 767px) calc(100vw - 32px), 240px"
                            title={post.title}
                        />
                    </IntentPrefetchLink>
                ) : null}
            </article>
        </ContentCardTransition>
    );
}
