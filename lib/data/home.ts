import {getPublishedWorkRowsByIds, mapWorkListRow, type WorkListItem,} from "@/lib/data/works";
import {getTagsByWorkIds} from "@/lib/data/tags";
import {createServerSupabaseClient} from "@/lib/supabase/server";

export type HomeFeaturedWork = WorkListItem & {
    displayOrder: number;
};

export async function getHomeFeaturedWorks(): Promise<HomeFeaturedWork[]> {
    const supabase = await createServerSupabaseClient();

    const {data: featuredWorks, error} = await supabase
        .from("home_featured_works")
        .select("work_id, display_order")
        .order("display_order", {ascending: true});

    if (error) {
        throw new Error(`Failed to fetch home featured works: ${error.message}`);
    }

    const workIds = featuredWorks.map((featuredWork) => featuredWork.work_id);
    const works = await getPublishedWorkRowsByIds(workIds);
    const worksById = new Map(works.map((work) => [work.id, work]));
    const tagsByWorkId = await getTagsByWorkIds(works.map((work) => work.id));

    return featuredWorks.flatMap((featuredWork) => {
        const work = worksById.get(featuredWork.work_id);

        if (!work) {
            return [];
        }

        return {
            ...mapWorkListRow(work, tagsByWorkId.get(work.id) ?? []),
            displayOrder: featuredWork.display_order,
        };
    });
}
