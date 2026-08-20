import {collectUniqueTags, mapTagRelations, type TagRelationRow} from "@/lib/data/relations";
import type {TagItem} from "@/lib/data/tags";
import {getPublicSupabaseClient} from "@/lib/supabase/public";
import {getImageUrl} from "@/lib/supabase/storage";
import {unstable_cache} from "next/cache";
import {cache} from "react";

import type {Database} from "@/lib/supabase/database.types";

type PostRow = Database["public"]["Tables"]["posts"]["Row"];
type PostStatus = PostRow["status"];
type PostListRow = Pick<
    PostRow,
    "cover_image_path" | "excerpt" | "published_at" | "slug" | "title"
> & {
    post_tags: TagRelationRow[];
};
type PostDetailRow = PostListRow & Pick<PostRow, "content" | "updated_at">;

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

export type BlogTagArchive = {
    posts: PostListItem[];
    tag: TagItem;
    tags: TagItem[];
};

const RECENT_POST_LIMIT = 3;
const DIRECTLY_READABLE_POST_STATUSES: PostStatus[] = ["published", "unlisted"];
const POST_LIST_SELECT = `
    cover_image_path,
    excerpt,
    published_at,
    slug,
    title,
    post_tags(tags(name, slug))
` as const;
const POST_DETAIL_SELECT = `
    content,
    cover_image_path,
    excerpt,
    published_at,
    slug,
    title,
    updated_at,
    post_tags(tags(name, slug))
` as const;

const getRecentPostsCached = unstable_cache(async function getRecentPosts(): Promise<PostListItem[]> {
    return mapPostListRows(await getPublishedPostRows(RECENT_POST_LIMIT));
}, ["recent-posts-v2"], {
    revalidate: 3_600,
});

export const getRecentPosts = cache(getRecentPostsCached);

const getBlogArchiveCached = unstable_cache(async function getBlogArchive(): Promise<BlogArchive> {
    const posts = mapPostListRows(await getPublishedPostRows());

    return {
        posts,
        tags: collectUniqueTags(posts),
    };
}, ["blog-archive-v2"], {
    revalidate: 3_600,
});

export const getBlogArchive = cache(getBlogArchiveCached);

const getPublishedPostSlugsCached = unstable_cache(async function getPublishedPostSlugs(): Promise<string[]> {
    const supabase = getPublicSupabaseClient();
    const {data: posts, error} = await supabase
        .from("posts")
        .select("slug")
        .eq("status", "published")
        .not("published_at", "is", null);

    if (error) {
        throw new Error(`Failed to fetch published post slugs: ${error.message}`);
    }

    return posts.map((post) => post.slug);
}, ["published-post-slugs-v2"], {
    revalidate: 3_600,
});

export const getPublishedPostSlugs = cache(getPublishedPostSlugsCached);

export async function getBlogTagSlugs(): Promise<string[]> {
    return (await getBlogArchive()).tags.map((tag) => tag.slug);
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

const getPostBySlugCached = unstable_cache(async function getPostBySlug(
    slug: string,
): Promise<PostDetail | null> {
    const supabase = getPublicSupabaseClient();
    const {data: post, error} = await supabase
        .from("posts")
        .select(POST_DETAIL_SELECT)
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

    return mapPostDetailRow(post as PostDetailRow);
}, ["post-by-slug-v2"], {
    revalidate: 3_600,
});

export const getPostBySlug = cache(getPostBySlugCached);

async function getPublishedPostRows(limit?: number): Promise<PostListRow[]> {
    const supabase = getPublicSupabaseClient();
    let query = supabase
        .from("posts")
        .select(POST_LIST_SELECT)
        .eq("status", "published")
        .not("published_at", "is", null)
        .order("published_at", {ascending: false});

    if (limit !== undefined) {
        query = query.limit(limit);
    }

    const {data: posts, error} = await query;

    if (error) {
        throw new Error(`Failed to fetch published posts: ${error.message}`);
    }

    return posts.filter((post) => post.published_at !== null) as PostListRow[];
}

function mapPostListRows(posts: PostListRow[]): PostListItem[] {
    return posts.map(mapPostListRow);
}

function mapPostListRow(row: PostListRow): PostListItem {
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

function mapPostDetailRow(row: PostDetailRow): PostDetail {
    return {
        ...mapPostListRow(row),
        content: row.content,
        updatedAt: row.updated_at,
    };
}
