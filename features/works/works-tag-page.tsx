import {ContentListTransition} from "@/components/ui/content-list-transition";
import {EmptyState} from "@/components/ui/empty-state";
import {PageHeader} from "@/components/ui/page-header";
import {ParentRouteLink} from "@/components/ui/parent-route-link";
import {ResponsiveTagFilter} from "@/components/ui/responsive-tag-filter";
import {WorkTile} from "@/features/works/work-tile";

import type {TagItem} from "@/lib/data/tags";
import type {WorkListItem} from "@/lib/data/works";

type WorksTagPageProps = {
    tag: TagItem;
    tags: TagItem[];
    works: WorkListItem[];
};

export function WorksTagPage({tag, tags, works}: WorksTagPageProps) {
    return (
        <div className="site-container flex flex-1 flex-col gap-10 py-14 md:py-20">
            <ParentRouteLink href="/works" label="Works"/>
            <PageHeader
                title={tag.name}
            />

            <ResponsiveTagFilter
                activeSlug={tag.slug}
                allHref="/works"
                hrefPrefix="/works/tags"
                tags={tags}
            />

            <ContentListTransition name="works-filter-results">
                <section>
                    {works.length > 0 ? (
                        <div className="grid gap-10 md:grid-cols-2 md:gap-x-4 md:gap-y-12 xl:grid-cols-3">
                            {works.map((work, index) => (
                                <WorkTile key={work.slug} priority={index < 2} work={work}/>
                            ))}
                        </div>
                    ) : (
                        <EmptyState
                            message="이 태그에 연결된 공개 작업이 없습니다."
                            title="아직 Works가 없습니다."
                        />
                    )}
                </section>
            </ContentListTransition>
        </div>
    );
}
