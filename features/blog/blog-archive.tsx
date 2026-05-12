import {ContentListTransition} from "@/components/ui/content-list-transition";
import {EmptyState} from "@/components/ui/empty-state";
import {PageHeader} from "@/components/ui/page-header";
import {ResponsiveTagFilter} from "@/components/ui/responsive-tag-filter";
import {PostListItem} from "@/features/blog/post-list-item";

import type {PostListItem as PostListItemData} from "@/lib/data/posts";
import type {TagItem} from "@/lib/data/tags";

type BlogArchiveProps = {
    posts: PostListItemData[];
    tags: TagItem[];
};

export function BlogArchive({posts, tags}: BlogArchiveProps) {
    return (
        <div className="site-container flex flex-1 flex-col gap-10 py-14 md:py-20">
            <PageHeader
                title="Blog"
            />

            {tags.length > 0 ? (
                <ResponsiveTagFilter allHref="/blog" hrefPrefix="/blog/tags" tags={tags}/>
            ) : null}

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
                            message="공개된 글이 생기면 이곳에 표시됩니다."
                            title="아직 공개된 Posts가 없습니다."
                        />
                    )}
                </section>
            </ContentListTransition>
        </div>
    );
}
