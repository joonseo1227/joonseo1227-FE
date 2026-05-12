import {createServerSupabaseClient} from "@/lib/supabase/server";

import type {Database} from "@/lib/supabase/database.types";

type PostTagRow = Pick<
    Database["public"]["Tables"]["post_tags"]["Row"],
    "post_id" | "tag_id"
>;

type TagRow = Database["public"]["Tables"]["tags"]["Row"];

type WorkTagRow = Pick<
    Database["public"]["Tables"]["work_tags"]["Row"],
    "tag_id" | "work_id"
>;

export type TagItem = {
    name: string;
    slug: string;
};

export async function getTagBySlug(slug: string): Promise<TagItem | null> {
    const supabase = await createServerSupabaseClient();

    const {data: tag, error} = await supabase
        .from("tags")
        .select("id, name, slug")
        .eq("slug", slug)
        .maybeSingle();

    if (error) {
        throw new Error(`Failed to fetch tag by slug: ${error.message}`);
    }

    if (!tag) {
        return null;
    }

    return mapTagRow(tag);
}

export async function getBlogTags(): Promise<TagItem[]> {
    const supabase = await createServerSupabaseClient();

    const {data: posts, error: postsError} = await supabase
        .from("posts")
        .select("id")
        .eq("status", "published");

    if (postsError) {
        throw new Error(`Failed to fetch published post ids: ${postsError.message}`);
    }

    const postIds = posts.map((post) => post.id);

    if (postIds.length === 0) {
        return [];
    }

    const tagMap = await getTagsByPostIds(postIds);

    return sortTags([...new Map([...tagMap.values()].flat().map((tag) => [tag.slug, tag])).values()]);
}

export async function getWorkTags(): Promise<TagItem[]> {
    const supabase = await createServerSupabaseClient();

    const {data: works, error: worksError} = await supabase
        .from("works")
        .select("id")
        .eq("status", "published");

    if (worksError) {
        throw new Error(`Failed to fetch published work ids: ${worksError.message}`);
    }

    const workIds = works.map((work) => work.id);

    if (workIds.length === 0) {
        return [];
    }

    const tagMap = await getTagsByWorkIds(workIds);

    return sortTags([...new Map([...tagMap.values()].flat().map((tag) => [tag.slug, tag])).values()]);
}

export async function getTagsByPostIds(
    postIds: string[],
): Promise<Map<string, TagItem[]>> {
    if (postIds.length === 0) {
        return new Map();
    }

    const supabase = await createServerSupabaseClient();

    const {data: postTags, error: postTagsError} = await supabase
        .from("post_tags")
        .select("post_id, tag_id")
        .in("post_id", postIds);

    if (postTagsError) {
        throw new Error(`Failed to fetch post tags: ${postTagsError.message}`);
    }

    return getTagsByOwnerIds(postTags, (postTag) => postTag.post_id);
}

export async function getTagsByWorkIds(
    workIds: string[],
): Promise<Map<string, TagItem[]>> {
    if (workIds.length === 0) {
        return new Map();
    }

    const supabase = await createServerSupabaseClient();

    const {data: workTags, error: workTagsError} = await supabase
        .from("work_tags")
        .select("work_id, tag_id")
        .in("work_id", workIds);

    if (workTagsError) {
        throw new Error(`Failed to fetch work tags: ${workTagsError.message}`);
    }

    return getTagsByOwnerIds(workTags, (workTag) => workTag.work_id);
}

async function getTagsByOwnerIds<TJoinRow extends PostTagRow | WorkTagRow>(
    joinRows: TJoinRow[],
    getOwnerId: (joinRow: TJoinRow) => string,
): Promise<Map<string, TagItem[]>> {
    const tagIds = [...new Set(joinRows.map((row) => row.tag_id))];

    if (tagIds.length === 0) {
        return new Map();
    }

    const supabase = await createServerSupabaseClient();

    const {data: tags, error: tagsError} = await supabase
        .from("tags")
        .select("id, name, slug")
        .in("id", tagIds)
        .order("name", {ascending: true});

    if (tagsError) {
        throw new Error(`Failed to fetch tags: ${tagsError.message}`);
    }

    const tagsById = new Map(tags.map((tag) => [tag.id, mapTagRow(tag)]));
    const tagsByOwnerId = new Map<string, TagItem[]>();

    for (const joinRow of joinRows) {
        const tag = tagsById.get(joinRow.tag_id);
        const ownerId = getOwnerId(joinRow);

        if (!tag) {
            continue;
        }

        tagsByOwnerId.set(ownerId, [...(tagsByOwnerId.get(ownerId) ?? []), tag]);
    }

    for (const [ownerId, ownerTags] of tagsByOwnerId) {
        tagsByOwnerId.set(ownerId, sortTags(ownerTags));
    }

    return tagsByOwnerId;
}

function mapTagRow(row: TagRow): TagItem {
    return {
        name: row.name,
        slug: row.slug,
    };
}

function sortTags(tags: TagItem[]): TagItem[] {
    return tags.toSorted((first, second) => first.name.localeCompare(second.name));
}
