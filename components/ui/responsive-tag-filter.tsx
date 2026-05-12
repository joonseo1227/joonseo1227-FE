import {MobileTagDisclosure} from "@/components/ui/mobile-tag-disclosure";
import {TagGroup} from "@/components/ui/tag-group";

import type {TagItem} from "@/lib/data/tags";

type ResponsiveTagFilterProps = {
    activeSlug?: string;
    allHref: string;
    hrefPrefix: string;
    tags: TagItem[];
};

const collapsedMobileInlineSize = 288;
const collapsedMobileRows = 2;
const tagColumnGap = 8;
const tagInlinePadding = 16;
const averageLatinGlyphWidth = 7;
const averageWideGlyphWidth = 12;
const overflowButtonWidth = 46;

export function ResponsiveTagFilter({
                                        activeSlug,
                                        allHref,
                                        hrefPrefix,
                                        tags,
                                    }: ResponsiveTagFilterProps) {
    const orderedTags = getCollapsedTagOrder(tags, activeSlug);
    const visibleMobileTagCount = getCollapsedMobileTagCount(orderedTags);
    const getTagHref = (tag: TagItem) =>
        tag.slug === activeSlug ? allHref : `${hrefPrefix}/${tag.slug}`;

    return (
        <section className="space-y-3 md:space-y-4">
            <h2 className="eyebrow">태그</h2>

            <MobileTagDisclosure
                activeSlug={activeSlug}
                allHref={allHref}
                hrefPrefix={hrefPrefix}
                initialVisibleCount={visibleMobileTagCount}
                tags={orderedTags}
            />

            <div className="hidden md:block">
                <TagGroup
                    activeSlug={activeSlug}
                    getHref={getTagHref}
                    tags={orderedTags}
                />
            </div>
        </section>
    );
}

function getCollapsedTagOrder(tags: TagItem[], activeSlug?: string): TagItem[] {
    if (!activeSlug) {
        return tags;
    }

    const activeTag = tags.find((tag) => tag.slug === activeSlug);

    if (!activeTag) {
        return tags;
    }

    return [activeTag, ...tags.filter((tag) => tag.slug !== activeSlug)];
}

function getCollapsedMobileTagCount(tags: TagItem[]): number {
    if (tags.length === 0) {
        return 0;
    }

    for (let count = tags.length; count > 0; count -= 1) {
        const hiddenCount = tags.length - count;
        const widths = tags.slice(0, count).map((tag) => estimateTagWidth(tag.name));

        if (hiddenCount > 0) {
            widths.push(estimateOverflowButtonWidth(hiddenCount));
        }

        if (fitsWithinRows(widths, collapsedMobileInlineSize, tagColumnGap, collapsedMobileRows)) {
            return count;
        }
    }

    return 1;
}

function estimateOverflowButtonWidth(hiddenCount: number): number {
    return overflowButtonWidth + String(hiddenCount).length * averageLatinGlyphWidth;
}

function estimateTagWidth(label: string): number {
    return [...label].reduce((width, character) => {
        const codePoint = character.codePointAt(0) ?? 0;
        const glyphWidth = codePoint > 0x2e80
            ? averageWideGlyphWidth
            : averageLatinGlyphWidth;

        return width + glyphWidth;
    }, tagInlinePadding);
}

function fitsWithinRows(
    widths: number[],
    containerWidth: number,
    gap: number,
    maxRows: number,
): boolean {
    let rowCount = 1;
    let rowWidth = 0;

    for (const width of widths) {
        if (rowWidth === 0) {
            rowWidth = width;
            continue;
        }

        const nextWidth = rowWidth + gap + width;

        if (nextWidth <= containerWidth) {
            rowWidth = nextWidth;
            continue;
        }

        rowCount += 1;
        rowWidth = width;

        if (rowCount > maxRows) {
            return false;
        }
    }

    return true;
}
