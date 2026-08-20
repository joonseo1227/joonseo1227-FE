import {getPublicSupabaseClient} from "@/lib/supabase/public";

import type {Database} from "@/lib/supabase/database.types";

type TagRow = Database["public"]["Tables"]["tags"]["Row"];

type OwnerTagRelation = {
    ownerId: string;
    tag: TagItem | null;
};

export type TagItem = {
    name: string;
    slug: string;
};

export async function getTagBySlug(slug: string): Promise<TagItem | null> {
    const supabase = getPublicSupabaseClient();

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
    const supabase = getPublicSupabaseClient();

    const {data: postTags, error} = await supabase
        .from("post_tags")
        .select("tags(name, slug), posts!inner(status)")
        .eq("posts.status", "published");

    if (error) {
        throw new Error(`Failed to fetch blog tags: ${error.message}`);
    }

    return uniqueTags(postTags.flatMap((row) => row.tags ? [row.tags] : []));
}

export async function getWorkTags(): Promise<TagItem[]> {
    const supabase = getPublicSupabaseClient();

    const {data: workTags, error} = await supabase
        .from("work_tags")
        .select("tags(name, slug), works!inner(status)")
        .eq("works.status", "published");

    if (error) {
        throw new Error(`Failed to fetch work tags: ${error.message}`);
    }

    return uniqueTags(workTags.flatMap((row) => row.tags ? [row.tags] : []));
}

export async function getTagsByPostIds(
    postIds: string[],
): Promise<Map<string, TagItem[]>> {
    if (postIds.length === 0) {
        return new Map();
    }

    const supabase = getPublicSupabaseClient();

    const {data: postTags, error} = await supabase
        .from("post_tags")
        .select("post_id, tags(name, slug)")
        .in("post_id", postIds);

    if (error) {
        throw new Error(`Failed to fetch post tags: ${error.message}`);
    }

    return groupTagsByOwner(postTags.map((row) => ({ownerId: row.post_id, tag: row.tags})));
}

export async function getTagsByWorkIds(
    workIds: string[],
): Promise<Map<string, TagItem[]>> {
    if (workIds.length === 0) {
        return new Map();
    }

    const supabase = getPublicSupabaseClient();

    const {data: workTags, error} = await supabase
        .from("work_tags")
        .select("work_id, tags(name, slug)")
        .in("work_id", workIds);

    if (error) {
        throw new Error(`Failed to fetch work tags: ${error.message}`);
    }

    return groupTagsByOwner(workTags.map((row) => ({ownerId: row.work_id, tag: row.tags})));
}

function groupTagsByOwner(rows: OwnerTagRelation[]): Map<string, TagItem[]> {
    const tagsByOwnerId = new Map<string, TagItem[]>();

    for (const {ownerId, tag} of rows) {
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

function uniqueTags(tags: TagItem[]): TagItem[] {
    return sortTags([...new Map(tags.map((tag) => [tag.slug, tag])).values()]);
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
