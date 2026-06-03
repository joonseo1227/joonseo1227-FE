import {getTagBySlug, getTagsByPostIds, type TagItem} from "@/lib/data/tags";
import {createServerSupabaseClient} from "@/lib/supabase/server";
import {getImageUrl} from "@/lib/supabase/storage";

import type {Database} from "@/lib/supabase/database.types";

type PostRow = Database["public"]["Tables"]["posts"]["Row"];
type PostStatus = PostRow["status"];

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

export type TaggedPosts = {
    posts: PostListItem[];
    tag: TagItem;
};

const RECENT_POST_LIMIT = 3;
const DIRECTLY_READABLE_POST_STATUSES: PostStatus[] = ["published", "unlisted"];

export async function getRecentPosts(): Promise<PostListItem[]> {
    const posts = await getPublishedPostRows(RECENT_POST_LIMIT);

    return mapPostListRows(posts);
}

export async function getPublishedPosts(): Promise<PostListItem[]> {
    const posts = await getPublishedPostRows();

    return mapPostListRows(posts);
}

export async function getPublishedPostsByTagSlug(
    tagSlug: string,
): Promise<TaggedPosts | null> {
    const tag = await getTagBySlug(tagSlug);

    if (!tag) {
        return null;
    }

    const supabase = await createServerSupabaseClient();

    const {data: tagRows, error: tagRowsError} = await supabase
        .from("tags")
        .select("id")
        .eq("slug", tagSlug)
        .limit(1);

    if (tagRowsError) {
        throw new Error(`Failed to fetch post tag id: ${tagRowsError.message}`);
    }

    const tagId = tagRows[0]?.id;

    if (!tagId) {
        return null;
    }

    const {data: postTags, error: postTagsError} = await supabase
        .from("post_tags")
        .select("post_id")
        .eq("tag_id", tagId);

    if (postTagsError) {
        throw new Error(`Failed to fetch posts by tag: ${postTagsError.message}`);
    }

    const postIds = postTags.map((postTag) => postTag.post_id);

    if (postIds.length === 0) {
        return {
            posts: [],
            tag,
        };
    }

    const posts = await getPublishedPostRowsByIds(postIds);

    return {
        posts: await mapPostListRows(posts),
        tag,
    };
}

export async function getPostBySlug(slug: string): Promise<PostDetail | null> {
    const supabase = await createServerSupabaseClient();

    const {data: post, error} = await supabase
        .from("posts")
        .select("*")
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

    const tagsByPostId = await getTagsByPostIds([post.id]);

    return mapPostDetailRow(post, tagsByPostId.get(post.id) ?? []);
}

async function getPublishedPostRowsByIds(postIds: string[]): Promise<PostRow[]> {
    if (postIds.length === 0) {
        return [];
    }

    const supabase = await createServerSupabaseClient();

    const {data: posts, error} = await supabase
        .from("posts")
        .select("*")
        .in("id", postIds)
        .eq("status", "published")
        .not("published_at", "is", null)
        .order("published_at", {ascending: false});

    if (error) {
        throw new Error(`Failed to fetch published posts by ids: ${error.message}`);
    }

    return posts.filter((post) => post.published_at !== null);
}

async function getPublishedPostRows(limit?: number): Promise<PostRow[]> {
    const supabase = await createServerSupabaseClient();
    let query = supabase
        .from("posts")
        .select("*")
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

    return posts.filter((post) => post.published_at !== null);
}

async function mapPostListRows(posts: PostRow[]): Promise<PostListItem[]> {
    const tagsByPostId = await getTagsByPostIds(posts.map((post) => post.id));

    return posts
        .filter((post) => post.published_at !== null)
        .map((post) => mapPostListRow(post, tagsByPostId.get(post.id) ?? []));
}

function mapPostListRow(row: PostRow, tags: TagItem[]): PostListItem {
    if (!row.published_at) {
        throw new Error(`Published post is missing published_at: ${row.slug}`);
    }

    return {
        coverImageUrl: getImageUrl(row.cover_image_path),
        excerpt: row.excerpt,
        publishedAt: row.published_at,
        slug: row.slug,
        tags,
        title: row.title,
    };
}

function mapPostDetailRow(row: PostRow, tags: TagItem[]): PostDetail {
    return {
        ...mapPostListRow(row, tags),
        content: row.content,
        updatedAt: row.updated_at,
    };
}
