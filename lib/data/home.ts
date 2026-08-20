import type {TagRelationRow} from "@/lib/data/relations";
import {mapWorkListRow, type WorkListItem} from "@/lib/data/works";
import {getPublicSupabaseClient} from "@/lib/supabase/public";

import type {Database} from "@/lib/supabase/database.types";

type WorkRow = Database["public"]["Tables"]["works"]["Row"];
type FeaturedWorkRow = {
    display_order: number;
    works: WorkRow & {
        work_tags: TagRelationRow[];
    };
};

export type HomeFeaturedWork = WorkListItem & {
    displayOrder: number;
};

export async function getHomeFeaturedWorks(): Promise<HomeFeaturedWork[]> {
    const supabase = getPublicSupabaseClient();

    const {data: featuredWorks, error} = await supabase
        .from("home_featured_works")
        .select(`
            display_order,
            works!inner(
                *,
                work_tags(tags(name, slug))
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
}
