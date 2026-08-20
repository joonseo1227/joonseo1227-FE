import {collectUniqueTags, mapTagRelations, type TagRelationRow} from "@/lib/data/relations";
import type {TagItem} from "@/lib/data/tags";
import {getPublicSupabaseClient} from "@/lib/supabase/public";
import {getImageUrl} from "@/lib/supabase/storage";
import {cache} from "react";

import type {Database} from "@/lib/supabase/database.types";

type PostRow = Database["public"]["Tables"]["posts"]["Row"];
type PostStatus = PostRow["status"];
type PostWithTagsRow = PostRow & {
    post_tags: TagRelationRow[];
};

export type PostListItem = {
    coverImageUrl: string | null;
    excerpt: string;
    publishedAt: string;
    slug: string;
    tags: TagItem[];
    title: string;
};

export type PostDetail = PostListItem & {
    content: string;
    updatedAt: string;
};

export type BlogArchive = {
    posts: PostListItem[];
    tags: TagItem[];
};

export type TaggedPosts = {
    posts: PostListItem[];
    tag: TagItem;
};

export type BlogTagArchive = TaggedPosts & {
    tags: TagItem[];
};

const RECENT_POST_LIMIT = 3;
const DIRECTLY_READABLE_POST_STATUSES: PostStatus[] = ["published", "unlisted"];
const POST_WITH_TAGS_SELECT = `
    *,
    post_tags(tags(name, slug))
` as const;

export async function getRecentPosts(): Promise<PostListItem[]> {
    return mapPostListRows(await getPublishedPostRows(RECENT_POST_LIMIT));
}

export const getBlogArchive = cache(async function getBlogArchive(): Promise<BlogArchive> {
    const posts = mapPostListRows(await getPublishedPostRows());

    return {
        posts,
        tags: collectUniqueTags(posts),
    };
});

export async function getPublishedPosts(): Promise<PostListItem[]> {
    return mapPostListRows(await getPublishedPostRows());
}

export async function getPublishedPostsByTagSlug(
    tagSlug: string,
): Promise<TaggedPosts | null> {
    return getBlogTagArchive(tagSlug);
}

export const getBlogTagArchive = cache(async function getBlogTagArchive(
    tagSlug: string,
): Promise<BlogTagArchive | null> {
    const archive = await getBlogArchive();
    const tag = archive.tags.find((candidate) => candidate.slug === tagSlug);

    if (!tag) {
        return null;
    }

    return {
        posts: archive.posts.filter((post) =>
            post.tags.some((postTag) => postTag.slug === tagSlug),
        ),
        tag,
        tags: archive.tags,
    };
});

export const getPostBySlug = cache(async function getPostBySlug(
    slug: string,
): Promise<PostDetail | null> {
    const supabase = getPublicSupabaseClient();
    const {data: post, error} = await supabase
        .from("posts")
        .select(POST_WITH_TAGS_SELECT)
        .eq("slug", slug)
        .in("status", DIRECTLY_READABLE_POST_STATUSES)
        .not("published_at", "is", null)
        .maybeSingle();

    if (error) {
        throw new Error(`Failed to fetch post by slug: ${error.message}`);
    }

    if (!post || !post.published_at) {
        return null;
    }

    return mapPostDetailRow(post as PostWithTagsRow);
});

async function getPublishedPostRows(limit?: number): Promise<PostWithTagsRow[]> {
    const supabase = getPublicSupabaseClient();
    let query = supabase
        .from("posts")
        .select(POST_WITH_TAGS_SELECT)
        .eq("status", "published")
        .not("published_at", "is", null)
        .order("published_at", {ascending: false});

    if (limit) {
        query = query.limit(limit);
    }

    const {data: posts, error} = await query;

    if (error) {
        throw new Error(`Failed to fetch published posts: ${error.message}`);
    }

    return posts.filter((post) => post.published_at !== null) as PostWithTagsRow[];
}

function mapPostListRows(posts: PostWithTagsRow[]): PostListItem[] {
    return posts
        .filter((post) => post.published_at !== null)
        .map((post) => mapPostListRow(post));
}

function mapPostListRow(row: PostWithTagsRow): PostListItem {
    if (!row.published_at) {
        throw new Error(`Published post is missing published_at: ${row.slug}`);
    }

    return {
        coverImageUrl: getImageUrl(row.cover_image_path),
        excerpt: row.excerpt,
        publishedAt: row.published_at,
        slug: row.slug,
        tags: mapTagRelations(row.post_tags),
        title: row.title,
    };
}

function mapPostDetailRow(row: PostWithTagsRow): PostDetail {
    return {
        ...mapPostListRow(row),
        content: row.content,
        updatedAt: row.updated_at,
    };
}
