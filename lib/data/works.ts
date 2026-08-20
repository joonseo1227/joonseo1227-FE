import {collectUniqueTags, mapTagRelations, type TagRelationRow} from "@/lib/data/relations";
import type {TagItem} from "@/lib/data/tags";
import {getPublicSupabaseClient} from "@/lib/supabase/public";
import {getImageUrl} from "@/lib/supabase/storage";
import {unstable_cache} from "next/cache";
import {cache} from "react";

import type {Database} from "@/lib/supabase/database.types";

type WorkRow = Database["public"]["Tables"]["works"]["Row"];
type WorkGalleryImageRow = Pick<
    Database["public"]["Tables"]["work_gallery_images"]["Row"],
    "alt_text" | "caption" | "display_order" | "height" | "image_path" | "width"
>;
type WorkLinkRow = Pick<
    Database["public"]["Tables"]["work_links"]["Row"],
    "display_order" | "label" | "url"
>;
type WorkSectionRow = Pick<
    Database["public"]["Tables"]["work_sections"]["Row"],
    "body" | "display_order" | "title"
>;
export type WorkListRow = Pick<
    WorkRow,
    "cover_image_path" | "ended_at" | "slug" | "started_at" | "summary" | "title"
> & {
    work_tags: TagRelationRow[];
};
type WorkDetailRow = WorkListRow & Pick<WorkRow, "role" | "updated_at"> & {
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

export type WorksArchive = {
    tags: TagItem[];
    works: WorkListItem[];
};

export type WorksTagArchive = {
    tag: TagItem;
    tags: TagItem[];
    works: WorkListItem[];
};

export const WORK_LIST_SELECT = `
    cover_image_path,
    ended_at,
    slug,
    started_at,
    summary,
    title,
    work_tags(tags(name, slug))
` as const;
const WORK_DETAIL_SELECT = `
    cover_image_path,
    ended_at,
    role,
    slug,
    started_at,
    summary,
    title,
    updated_at,
    work_tags(tags(name, slug)),
    work_sections(body, display_order, title),
    work_links(display_order, label, url),
    work_gallery_images(alt_text, caption, display_order, height, image_path, width)
` as const;

const getWorksArchiveCached = unstable_cache(async function getWorksArchive(): Promise<WorksArchive> {
    const works = mapWorkListRows(await getPublishedWorkRows());

    return {
        tags: collectUniqueTags(works),
        works,
    };
}, ["works-archive-v2"], {
    revalidate: 3_600,
});

export const getWorksArchive = cache(getWorksArchiveCached);

const getPublishedWorkSlugsCached = unstable_cache(async function getPublishedWorkSlugs(): Promise<string[]> {
    const supabase = getPublicSupabaseClient();
    const {data: works, error} = await supabase
        .from("works")
        .select("slug")
        .eq("status", "published");

    if (error) {
        throw new Error(`Failed to fetch published work slugs: ${error.message}`);
    }

    return works.map((work) => work.slug);
}, ["published-work-slugs-v2"], {
    revalidate: 3_600,
});

export const getPublishedWorkSlugs = cache(getPublishedWorkSlugsCached);

export async function getWorkTagSlugs(): Promise<string[]> {
    return (await getWorksArchive()).tags.map((tag) => tag.slug);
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

const getWorkBySlugCached = unstable_cache(async function getWorkBySlug(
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
}, ["work-by-slug-v2"], {
    revalidate: 3_600,
});

export const getWorkBySlug = cache(getWorkBySlugCached);

export function mapWorkListRow(row: WorkListRow): WorkListItem {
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

function mapWorkListRows(works: WorkListRow[]): WorkListItem[] {
    return works.map(mapWorkListRow);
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

function mapWorkLinkRow(row: WorkLinkRow): WorkLink {
    return {
        displayOrder: row.display_order,
        label: row.label,
        url: row.url,
    };
}

function mapWorkSectionRow(row: WorkSectionRow): WorkSection {
    return {
        body: row.body,
        displayOrder: row.display_order,
        title: row.title,
    };
}

function mapWorkGalleryImageRow(row: WorkGalleryImageRow): WorkGalleryImage {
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

async function getPublishedWorkRows(): Promise<WorkListRow[]> {
    const supabase = getPublicSupabaseClient();
    const {data: works, error} = await supabase
        .from("works")
        .select(WORK_LIST_SELECT)
        .eq("status", "published")
        .order("started_at", {ascending: false, nullsFirst: false})
        .order("created_at", {ascending: false});

    if (error) {
        throw new Error(`Failed to fetch published works: ${error.message}`);
    }

    return works as WorkListRow[];
}
