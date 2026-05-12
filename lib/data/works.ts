import {getTagBySlug, getTagsByWorkIds, type TagItem} from "@/lib/data/tags";
import {createServerSupabaseClient} from "@/lib/supabase/server";
import {getImageUrl} from "@/lib/supabase/storage";

import type {Database} from "@/lib/supabase/database.types";

type WorkRow = Database["public"]["Tables"]["works"]["Row"];
type WorkGalleryImageRow = Database["public"]["Tables"]["work_gallery_images"]["Row"];
type WorkLinkRow = Database["public"]["Tables"]["work_links"]["Row"];
type WorkSectionRow = Database["public"]["Tables"]["work_sections"]["Row"];

export type WorkGalleryImageOrientation = "landscape" | "portrait" | "square";

export type WorkListItem = {
    coverImageUrl: string | null;
    endedAt: string | null;
    slug: string;
    startedAt: string | null;
    summary: string;
    tags: TagItem[];
    title: string;
};

export type WorkSection = {
    body: string;
    displayOrder: number;
    title: string | null;
};

export type WorkLink = {
    displayOrder: number;
    label: string;
    url: string;
};

export type WorkGalleryImage = {
    altText: string;
    caption: string | null;
    displayOrder: number;
    height: number;
    imageUrl: string;
    orientation: WorkGalleryImageOrientation;
    width: number;
};

export type WorkDetail = WorkListItem & {
    galleryImages: WorkGalleryImage[];
    links: WorkLink[];
    role: string | null;
    sections: WorkSection[];
    updatedAt: string;
};

export type TaggedWorks = {
    tag: TagItem;
    works: WorkListItem[];
};

export async function getPublishedWorks(): Promise<WorkListItem[]> {
    const works = await getPublishedWorkRows();

    return mapWorkListRows(works);
}

export async function getPublishedWorksByTagSlug(
    tagSlug: string,
): Promise<TaggedWorks | null> {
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
        throw new Error(`Failed to fetch work tag id: ${tagRowsError.message}`);
    }

    const tagId = tagRows[0]?.id;

    if (!tagId) {
        return null;
    }

    const {data: workTags, error: workTagsError} = await supabase
        .from("work_tags")
        .select("work_id")
        .eq("tag_id", tagId);

    if (workTagsError) {
        throw new Error(`Failed to fetch works by tag: ${workTagsError.message}`);
    }

    const workIds = workTags.map((workTag) => workTag.work_id);

    if (workIds.length === 0) {
        return {
            tag,
            works: [],
        };
    }

    const works = await getPublishedWorkRowsByIds(workIds);

    return {
        tag,
        works: await mapWorkListRows(works),
    };
}

export async function getWorkBySlug(slug: string): Promise<WorkDetail | null> {
    const supabase = await createServerSupabaseClient();

    const {data: work, error} = await supabase
        .from("works")
        .select("*")
        .eq("slug", slug)
        .eq("status", "published")
        .maybeSingle();

    if (error) {
        throw new Error(`Failed to fetch work by slug: ${error.message}`);
    }

    if (!work) {
        return null;
    }

    const [tagsByWorkId, linksByWorkId, sectionsByWorkId, galleryImagesByWorkId] = await Promise.all([
        getTagsByWorkIds([work.id]),
        getWorkLinksByWorkIds([work.id]),
        getWorkSectionsByWorkIds([work.id]),
        getWorkGalleryImagesByWorkIds([work.id]),
    ]);

    return mapWorkDetailRow(
        work,
        tagsByWorkId.get(work.id) ?? [],
        linksByWorkId.get(work.id) ?? [],
        sectionsByWorkId.get(work.id) ?? [],
        galleryImagesByWorkId.get(work.id) ?? [],
    );
}

export async function getPublishedWorkRowsByIds(
    workIds: string[],
): Promise<WorkRow[]> {
    if (workIds.length === 0) {
        return [];
    }

    const supabase = await createServerSupabaseClient();

    const {data: works, error} = await supabase
        .from("works")
        .select("*")
        .in("id", workIds)
        .eq("status", "published");

    if (error) {
        throw new Error(`Failed to fetch published works by ids: ${error.message}`);
    }

    return works;
}

export async function mapWorkListRows(
    works: WorkRow[],
): Promise<WorkListItem[]> {
    const tagsByWorkId = await getTagsByWorkIds(works.map((work) => work.id));

    return works.map((work) => mapWorkListRow(work, tagsByWorkId.get(work.id) ?? []));
}

export function mapWorkListRow(row: WorkRow, tags: TagItem[]): WorkListItem {
    return {
        coverImageUrl: getImageUrl(row.cover_image_path),
        endedAt: row.ended_at,
        slug: row.slug,
        startedAt: row.started_at,
        summary: row.summary,
        tags,
        title: row.title,
    };
}

export async function getWorkSectionsByWorkIds(
    workIds: string[],
): Promise<Map<string, WorkSection[]>> {
    if (workIds.length === 0) {
        return new Map();
    }

    const supabase = await createServerSupabaseClient();

    const {data: sections, error} = await supabase
        .from("work_sections")
        .select("body, display_order, title, work_id")
        .in("work_id", workIds)
        .order("display_order", {ascending: true});

    if (error) {
        throw new Error(`Failed to fetch work sections: ${error.message}`);
    }

    const sectionsByWorkId = new Map<string, WorkSection[]>();

    for (const section of sections) {
        sectionsByWorkId.set(section.work_id, [
            ...(sectionsByWorkId.get(section.work_id) ?? []),
            mapWorkSectionRow(section),
        ]);
    }

    return sectionsByWorkId;
}

export async function getWorkLinksByWorkIds(
    workIds: string[],
): Promise<Map<string, WorkLink[]>> {
    if (workIds.length === 0) {
        return new Map();
    }

    const supabase = await createServerSupabaseClient();

    const {data: links, error} = await supabase
        .from("work_links")
        .select("display_order, label, url, work_id")
        .in("work_id", workIds)
        .order("display_order", {ascending: true});

    if (error) {
        throw new Error(`Failed to fetch work links: ${error.message}`);
    }

    const linksByWorkId = new Map<string, WorkLink[]>();

    for (const link of links) {
        linksByWorkId.set(link.work_id, [
            ...(linksByWorkId.get(link.work_id) ?? []),
            mapWorkLinkRow(link),
        ]);
    }

    return linksByWorkId;
}

export async function getWorkGalleryImagesByWorkIds(
    workIds: string[],
): Promise<Map<string, WorkGalleryImage[]>> {
    if (workIds.length === 0) {
        return new Map();
    }

    const supabase = await createServerSupabaseClient();

    const {data: galleryImages, error} = await supabase
        .from("work_gallery_images")
        .select("alt_text, caption, display_order, height, image_path, width, work_id")
        .in("work_id", workIds)
        .order("display_order", {ascending: true});

    if (error) {
        throw new Error(`Failed to fetch work gallery images: ${error.message}`);
    }

    const galleryImagesByWorkId = new Map<string, WorkGalleryImage[]>();

    for (const galleryImage of galleryImages) {
        galleryImagesByWorkId.set(galleryImage.work_id, [
            ...(galleryImagesByWorkId.get(galleryImage.work_id) ?? []),
            mapWorkGalleryImageRow(galleryImage),
        ]);
    }

    return galleryImagesByWorkId;
}

function mapWorkDetailRow(
    row: WorkRow,
    tags: TagItem[],
    links: WorkLink[],
    sections: WorkSection[],
    galleryImages: WorkGalleryImage[],
): WorkDetail {
    return {
        ...mapWorkListRow(row, tags),
        galleryImages,
        links,
        role: row.role,
        sections,
        updatedAt: row.updated_at,
    };
}

function mapWorkLinkRow(row: Pick<WorkLinkRow, "display_order" | "label" | "url">): WorkLink {
    return {
        displayOrder: row.display_order,
        label: row.label,
        url: row.url,
    };
}

function mapWorkSectionRow(row: Pick<WorkSectionRow, "body" | "display_order" | "title">): WorkSection {
    return {
        body: row.body,
        displayOrder: row.display_order,
        title: row.title,
    };
}

function mapWorkGalleryImageRow(
    row: Pick<WorkGalleryImageRow, "alt_text" | "caption" | "display_order" | "height" | "image_path" | "width">,
): WorkGalleryImage {
    const width = Math.max(row.width, 1);
    const height = Math.max(row.height, 1);

    return {
        altText: row.alt_text,
        caption: row.caption,
        displayOrder: row.display_order,
        height,
        imageUrl: getImageUrl(row.image_path) ?? "",
        orientation: getWorkGalleryImageOrientation(width, height),
        width,
    };
}

function getWorkGalleryImageOrientation(
    width: number,
    height: number,
): WorkGalleryImageOrientation {
    if (Math.abs(width - height) / Math.max(width, height) < 0.08) {
        return "square";
    }

    return width > height ? "landscape" : "portrait";
}

async function getPublishedWorkRows(): Promise<WorkRow[]> {
    const supabase = await createServerSupabaseClient();

    const {data: works, error} = await supabase
        .from("works")
        .select("*")
        .eq("status", "published")
        .order("started_at", {ascending: false, nullsFirst: false})
        .order("created_at", {ascending: false});

    if (error) {
        throw new Error(`Failed to fetch published works: ${error.message}`);
    }

    return works;
}
