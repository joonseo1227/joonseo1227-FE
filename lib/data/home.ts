import {
    mapWorkListRow,
    WORK_LIST_SELECT,
    type WorkListItem,
    type WorkListRow,
} from "@/lib/data/works";
import {getPublicSupabaseClient} from "@/lib/supabase/public";
import {unstable_cache} from "next/cache";

type FeaturedWorkRow = {
    display_order: number;
    works: WorkListRow;
};

export type HomeFeaturedWork = WorkListItem & {
    displayOrder: number;
};

export const getHomeFeaturedWorks = unstable_cache(async function getHomeFeaturedWorks(): Promise<HomeFeaturedWork[]> {
    const supabase = getPublicSupabaseClient();

    const {data: featuredWorks, error} = await supabase
        .from("home_featured_works")
        .select(`
            display_order,
            works!inner(
                ${WORK_LIST_SELECT}
            )
        `)
        .eq("works.status", "published")
        .order("display_order", {ascending: true});

    if (error) {
        throw new Error(`Failed to fetch home featured works: ${error.message}`);
    }

    return (featuredWorks as FeaturedWorkRow[]).map((featuredWork) => ({
        ...mapWorkListRow(featuredWork.works),
        displayOrder: featuredWork.display_order,
    }));
}, ["home-featured-works-v2"], {
    revalidate: 3_600,
});
