import {ContentListTransition} from "@/components/ui/content-list-transition";
import {EmptyState} from "@/components/ui/empty-state";
import {PageHeader} from "@/components/ui/page-header";
import {ResponsiveTagFilter} from "@/components/ui/responsive-tag-filter";
import {WorkTile} from "@/features/works/work-tile";

import type {TagItem} from "@/lib/data/tags";
import type {WorkListItem} from "@/lib/data/works";

type WorksArchiveProps = {
    tags: TagItem[];
    works: WorkListItem[];
};

export function WorksArchive({tags, works}: WorksArchiveProps) {
    return (
        <div className="site-container flex flex-1 flex-col gap-10 py-14 md:py-20">
            <PageHeader
                title="Works"
            />

            {tags.length > 0 ? (
                <ResponsiveTagFilter allHref="/works" hrefPrefix="/works/tags" tags={tags}/>
            ) : null}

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
                            message="공개할 작업을 정리하는 중입니다."
                            title="아직 공개된 Works가 없습니다."
                        />
                    )}
                </section>
            </ContentListTransition>
        </div>
    );
}
