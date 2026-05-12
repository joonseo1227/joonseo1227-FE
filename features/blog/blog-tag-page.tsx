import {ContentListTransition} from "@/components/ui/content-list-transition";
import {EmptyState} from "@/components/ui/empty-state";
import {PageHeader} from "@/components/ui/page-header";
import {ParentRouteLink} from "@/components/ui/parent-route-link";
import {ResponsiveTagFilter} from "@/components/ui/responsive-tag-filter";
import {PostListItem} from "@/features/blog/post-list-item";

import type {PostListItem as PostListItemData} from "@/lib/data/posts";
import type {TagItem} from "@/lib/data/tags";

type BlogTagPageProps = {
    posts: PostListItemData[];
    tag: TagItem;
    tags: TagItem[];
};

export function BlogTagPage({posts, tag, tags}: BlogTagPageProps) {
    return (
        <div className="site-container flex flex-1 flex-col gap-10 py-14 md:py-20">
            <ParentRouteLink href="/blog" label="Blog"/>
            <PageHeader
                title={tag.name}
            />

            <ResponsiveTagFilter
                activeSlug={tag.slug}
                allHref="/blog"
                hrefPrefix="/blog/tags"
                tags={tags}
            />

            <ContentListTransition name="blog-filter-results">
                <section>
                    {posts.length > 0 ? (
                        <>
                            {posts.map((post, index) => (
                                <PostListItem key={post.slug} post={post} priority={index < 2}/>
                            ))}
                        </>
                    ) : (
                        <EmptyState
                            message="이 태그에 연결된 공개 글이 없습니다."
                            title="아직 Posts가 없습니다."
                        />
                    )}
                </section>
            </ContentListTransition>
        </div>
    );
}
