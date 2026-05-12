import {ContentCover} from "@/components/ui/content-cover";
import {ParentRouteLink} from "@/components/ui/parent-route-link";
import {MarkdownProse} from "@/components/ui/prose";
import {TagGroup} from "@/components/ui/tag-group";

import {profileContent} from "@/content/profile";
import type {PostDetail} from "@/lib/data/posts";
import {formatDate} from "@/lib/utils/date-format";

type PostDetailViewProps = {
    post: PostDetail;
};

const POST_AUTHOR = profileContent.header.title;

export function PostDetailView({post}: PostDetailViewProps) {
    return (
        <div className="flex-1 py-14 md:py-20">
            <div className="reading-container space-y-10">
                <ParentRouteLink href="/blog" label="Blog"/>
                <article className="space-y-8">
                    <ContentCover imageUrl={post.coverImageUrl} priority title={post.title}/>
                    <header className="space-y-5">
                        <div className="space-y-3">
                            <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.8125rem] leading-5 helper sm:text-sm">
                                <span>{POST_AUTHOR}</span>
                                <span aria-hidden="true" className="text-[var(--cds-border-strong)]">·</span>
                                <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                            </p>
                            <h1 className="text-[1.75rem] font-semibold leading-[1.12] text-[var(--cds-text-primary)] sm:text-4xl md:text-5xl">
                                {post.title}
                            </h1>
                        </div>
                        <p className="max-w-3xl text-base leading-7 muted sm:text-lg sm:leading-8">{post.excerpt}</p>
                        <TagGroup
                            getHref={(tag) => `/blog/tags/${tag.slug}`}
                            tags={post.tags}
                        />
                    </header>
                    <div className="border-t border-[var(--cds-border-subtle)] pt-10">
                        <MarkdownProse content={post.content}/>
                    </div>
                </article>
            </div>
        </div>
    );
}
