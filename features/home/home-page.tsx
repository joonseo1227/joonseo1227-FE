import {EmptyState} from "@/components/ui/empty-state";
import {SectionHeader} from "@/components/ui/section-header";
import {TextLink} from "@/components/ui/text-link";
import {PostListItem} from "@/features/blog/post-list-item";
import {HomeHero} from "@/features/home/home-hero";
import {WorkTile} from "@/features/works/work-tile";

import type {HomeFeaturedWork} from "@/lib/data/home";
import type {PostListItem as PostListItemData} from "@/lib/data/posts";

type HomePageProps = {
    featuredWorks: HomeFeaturedWork[];
    recentPosts: PostListItemData[];
};

export function HomePage({
                             featuredWorks,
                             recentPosts,
                         }: HomePageProps) {
    const visibleWorks = featuredWorks.slice(0, 3);

    return (
        <div className="flex-1">
            <HomeHero/>

            <section className="py-14 md:py-20">
                <div className="site-container">
                    <SectionHeader
                        action={<TextLink href="/works">모두 보기</TextLink>}
                        title="Works"
                    />
                    {visibleWorks.length > 0 ? (
                        <div className="grid gap-10 md:grid-cols-3 md:gap-x-4 md:gap-y-12">
                            {visibleWorks.map((work, index) => (
                                <WorkTile
                                    key={work.slug}
                                    priority={index === 0}
                                    work={work}
                                />
                            ))}
                        </div>
                    ) : (
                        <EmptyState
                            message="공개할 작업을 정리하는 중입니다."
                            title="준비 중입니다."
                        />
                    )}
                </div>
            </section>

            <section className="py-14 md:py-20">
                <div className="site-container">
                    <SectionHeader
                        action={<TextLink href="/blog">모두 보기</TextLink>}
                        title="Posts"
                    />
                    {recentPosts.length > 0 ? (
                        <>
                            {recentPosts.map((post, index) => (
                                <PostListItem
                                    key={post.slug}
                                    post={post}
                                    priority={index === 0}
                                />
                            ))}
                        </>
                    ) : (
                        <EmptyState
                            message="공개된 글이 생기면 이곳에 표시됩니다."
                            title="아직 공개된 Posts가 없습니다."
                        />
                    )}
                </div>
            </section>
        </div>
    );
}
