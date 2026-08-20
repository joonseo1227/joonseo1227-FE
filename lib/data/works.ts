import {collectUniqueTags, mapTagRelations, type TagRelationRow} from "@/lib/data/relations";
import type {TagItem} from "@/lib/data/tags";
import {getPublicSupabaseClient} from "@/lib/supabase/public";
import {getImageUrl} from "@/lib/supabase/storage";
import {cache} from "react";

import type {Database} from "@/lib/supabase/database.types";

type WorkRow = Database["public"]["Tables"]["works"]["Row"];
type WorkGalleryImageRow = Database["public"]["Tables"]["work_gallery_images"]["Row"];
type WorkLinkRow = Database["public"]["Tables"]["work_links"]["Row"];
type WorkSectionRow = Database["public"]["Tables"]["work_sections"]["Row"];
type WorkWithTagsRow = WorkRow & {
    work_tags: TagRelationRow[];
};
type WorkDetailRow = WorkWithTagsRow & {
    work_gallery_images: WorkGalleryImageRow[];
    work_links: WorkLinkRow[];
    work_sections: WorkSectionRow[];
};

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

export type WorksArchive = {
    tags: TagItem[];
    works: WorkListItem[];
};

export type WorksTagArchive = TaggedWorks & {
    tags: TagItem[];
};

const WORK_WITH_TAGS_SELECT = `
    *,
    work_tags(tags(name, slug))
` as const;

const WORK_DETAIL_SELECT = `
    *,
    work_tags(tags(name, slug)),
    work_sections(*),
    work_links(*),
    work_gallery_images(*)
` as const;

export async function getPublishedWorks(): Promise<WorkListItem[]> {
    const works = await getPublishedWorkRows();

    return mapWorkListRows(works);
}

export const getWorksArchive = cache(async function getWorksArchive(): Promise<WorksArchive> {
    const works = mapWorkListRows(await getPublishedWorkRows());

    return {
        tags: collectUniqueTags(works),
        works,
    };
});

export async function getPublishedWorksByTagSlug(
    tagSlug: string,
): Promise<TaggedWorks | null> {
    return getWorksTagArchive(tagSlug);
}

export const getWorksTagArchive = cache(async function getWorksTagArchive(
    tagSlug: string,
): Promise<WorksTagArchive | null> {
    const archive = await getWorksArchive();
    const tag = archive.tags.find((candidate) => candidate.slug === tagSlug);

    if (!tag) {
        return null;
    }

    return {
        tag,
        tags: archive.tags,
        works: archive.works.filter((work) =>
            work.tags.some((workTag) => workTag.slug === tagSlug),
        ),
    };
});

export const getWorkBySlug = cache(async function getWorkBySlug(
    slug: string,
): Promise<WorkDetail | null> {
    const supabase = getPublicSupabaseClient();

    const {data: work, error} = await supabase
        .from("works")
        .select(WORK_DETAIL_SELECT)
        .eq("slug", slug)
        .eq("status", "published")
        .maybeSingle();

    if (error) {
        throw new Error(`Failed to fetch work by slug: ${error.message}`);
    }

    if (!work) {
        return null;
    }

    return mapWorkDetailRow(work as WorkDetailRow);
});

export async function getPublishedWorkRowsByIds(
    workIds: string[],
): Promise<WorkWithTagsRow[]> {
    if (workIds.length === 0) {
        return [];
    }

    const supabase = getPublicSupabaseClient();

    const {data: works, error} = await supabase
        .from("works")
        .select(WORK_WITH_TAGS_SELECT)
        .in("id", workIds)
        .eq("status", "published");

    if (error) {
        throw new Error(`Failed to fetch published works by ids: ${error.message}`);
    }

    return works as WorkWithTagsRow[];
}

export function mapWorkListRows(
    works: WorkWithTagsRow[],
): WorkListItem[] {
    return works.map((work) => mapWorkListRow(work));
}

export function mapWorkListRow(row: WorkWithTagsRow): WorkListItem {
    return {
        coverImageUrl: getImageUrl(row.cover_image_path),
        endedAt: row.ended_at,
        slug: row.slug,
        startedAt: row.started_at,
        summary: row.summary,
        tags: mapTagRelations(row.work_tags),
        title: row.title,
    };
}

export async function getWorkSectionsByWorkIds(
    workIds: string[],
): Promise<Map<string, WorkSection[]>> {
    if (workIds.length === 0) {
        return new Map();
    }

    const supabase = getPublicSupabaseClient();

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

    const supabase = getPublicSupabaseClient();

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

    const supabase = getPublicSupabaseClient();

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

function mapWorkDetailRow(row: WorkDetailRow): WorkDetail {
    return {
        ...mapWorkListRow(row),
        galleryImages: row.work_gallery_images
            .toSorted((first, second) => first.display_order - second.display_order)
            .map(mapWorkGalleryImageRow),
        links: row.work_links
            .toSorted((first, second) => first.display_order - second.display_order)
            .map(mapWorkLinkRow),
        role: row.role,
        sections: row.work_sections
            .toSorted((first, second) => first.display_order - second.display_order)
            .map(mapWorkSectionRow),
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

async function getPublishedWorkRows(): Promise<WorkWithTagsRow[]> {
    const supabase = getPublicSupabaseClient();

    const {data: works, error} = await supabase
        .from("works")
        .select(WORK_WITH_TAGS_SELECT)
        .eq("status", "published")
        .order("started_at", {ascending: false, nullsFirst: false})
        .order("created_at", {ascending: false});

    if (error) {
        throw new Error(`Failed to fetch published works: ${error.message}`);
    }

    return works as WorkWithTagsRow[];
}
