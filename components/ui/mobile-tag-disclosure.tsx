"use client";

import {ChevronDown, ChevronUp} from "@carbon/icons-react";
import type {CSSProperties} from "react";
import {useEffect, useId, useLayoutEffect, useRef, useState} from "react";

import {IntentPrefetchLink} from "@/components/ui/intent-prefetch-link";
import {usePresenceTransition} from "@/components/ui/use-presence-transition";

import type {TagItem} from "@/lib/data/tags";

type MobileTagDisclosureProps = {
    activeSlug?: string;
    allHref: string;
    hrefPrefix: string;
    initialVisibleCount: number;
    tags: TagItem[];
};

type HiddenRegionStyle = CSSProperties & {
    "--responsive-tag-filter-hidden-size": string;
};

export function MobileTagDisclosure({
                                        activeSlug,
                                        allHref,
                                        hrefPrefix,
                                        initialVisibleCount,
                                        tags,
                                    }: MobileTagDisclosureProps) {
    const [isExpanded, setIsExpanded] = useState(false);
    const [collapsedTagCount, setCollapsedTagCount] = useState(initialVisibleCount);
    const [hiddenRegionBlockSize, setHiddenRegionBlockSize] = useState(0);
    const hiddenListId = useId();
    const visibleListRef = useRef<HTMLUListElement>(null);
    const hiddenRegionBodyRef = useRef<HTMLDivElement>(null);
    const measureListRef = useRef<HTMLUListElement>(null);
    const visibleTags = tags.slice(0, collapsedTagCount);
    const hiddenTags = tags.slice(collapsedTagCount);
    const hiddenCount = hiddenTags.length;
    const hasHiddenTags = hiddenCount > 0;
    const tagPresence = usePresenceTransition(isExpanded && hasHiddenTags, {
        durationMs: 420,
    });
    const ToggleIcon = isExpanded ? ChevronUp : ChevronDown;
    const getTagHref = (tag: TagItem) =>
        tag.slug === activeSlug ? allHref : `${hrefPrefix}/${tag.slug}`;

    useLayoutEffect(() => {
        const visibleListElement = visibleListRef.current;
        const measureListElement = measureListRef.current;

        if (!visibleListElement || !measureListElement) {
            return;
        }

        const measuredListElement: HTMLUListElement = measureListElement;
        let animationFrame = 0;

        function updateCollapsedTagCount() {
            cancelAnimationFrame(animationFrame);

            animationFrame = requestAnimationFrame(() => {
                const tagItems = Array.from(
                    measuredListElement.querySelectorAll("[data-tag-measure]"),
                );
                const toggleItems = Array.from(
                    measuredListElement.querySelectorAll("[data-overflow-measure]"),
                );
                const nextCount = getTwoLineTagCount({
                    containerWidth: measuredListElement.getBoundingClientRect().width,
                    tagCount: tags.length,
                    tagItems,
                    toggleItems,
                });

                setCollapsedTagCount((currentCount) =>
                    currentCount === nextCount ? currentCount : nextCount,
                );
            });
        }

        updateCollapsedTagCount();

        const resizeObserver = new ResizeObserver(updateCollapsedTagCount);
        resizeObserver.observe(visibleListElement);

        return () => {
            cancelAnimationFrame(animationFrame);
            resizeObserver.disconnect();
        };
    }, [activeSlug, tags]);

    useEffect(() => {
        const hiddenRegionBodyElement = hiddenRegionBodyRef.current;

        if (!hiddenRegionBodyElement || !tagPresence.isMounted) {
            return;
        }

        const measuredHiddenRegionBodyElement: HTMLDivElement = hiddenRegionBodyElement;
        let animationFrame = 0;

        function updateHiddenRegionBlockSize() {
            cancelAnimationFrame(animationFrame);

            animationFrame = requestAnimationFrame(() => {
                const nextBlockSize = Math.ceil(
                    measuredHiddenRegionBodyElement.scrollHeight,
                );

                setHiddenRegionBlockSize((currentBlockSize) =>
                    currentBlockSize === nextBlockSize
                        ? currentBlockSize
                        : nextBlockSize,
                );
            });
        }

        updateHiddenRegionBlockSize();

        const resizeObserver = new ResizeObserver(updateHiddenRegionBlockSize);
        resizeObserver.observe(measuredHiddenRegionBodyElement);

        return () => {
            cancelAnimationFrame(animationFrame);
            resizeObserver.disconnect();
        };
    }, [activeSlug, hiddenCount, hiddenTags, tagPresence.isMounted]);

    const hiddenRegionStyle: HiddenRegionStyle = {
        "--responsive-tag-filter-hidden-size": `${hiddenRegionBlockSize}px`,
    };

    return (
        <div className="relative md:hidden">
            <ul
                className="responsive-tag-filter-list flex flex-wrap gap-2"
                data-collapsible={hasHiddenTags ? "true" : undefined}
                ref={visibleListRef}
            >
                {visibleTags.map((tag) => (
                    <li key={tag.slug}>
                        <TagFilterLink
                            activeSlug={activeSlug}
                            href={getTagHref(tag)}
                            tag={tag}
                        />
                    </li>
                ))}
                {hasHiddenTags ? (
                    <li>
                        <button
                            aria-controls={hiddenListId}
                            aria-expanded={isExpanded}
                            aria-label={
                                isExpanded
                                    ? "태그 목록 접기"
                                    : `태그 ${hiddenCount}개 더 보기`
                            }
                            className="tag-link cursor-pointer"
                            onClick={() => setIsExpanded((current) => !current)}
                            type="button"
                        >
                            {isExpanded ? "접기" : `+${hiddenCount}`}
                            <ToggleIcon aria-hidden="true" className="ml-1" size={14}/>
                        </button>
                    </li>
                ) : null}
            </ul>

            <ul
                aria-hidden="true"
                className="pointer-events-none invisible absolute left-0 top-0 flex w-full flex-wrap gap-2"
                ref={measureListRef}
            >
                {tags.map((tag) => (
                    <li data-tag-measure="" key={tag.slug}>
                        <span className="tag-link">{tag.name}</span>
                    </li>
                ))}
                {tags.map((tag, index) => {
                    const overflowCount = index + 1;

                    return (
                        <li data-overflow-measure={overflowCount} key={`overflow-${tag.slug}`}>
                            <span className="tag-link">
                                +{overflowCount}
                                <ChevronDown aria-hidden="true" className="ml-1" size={14}/>
                            </span>
                        </li>
                    );
                })}
            </ul>

            {tagPresence.isMounted ? (
                <div
                    aria-hidden={!isExpanded}
                    className="responsive-tag-filter-hidden-region"
                    data-motion-state={tagPresence.phase}
                    id={hiddenListId}
                    inert={!isExpanded}
                    style={hiddenRegionStyle}
                >
                    <div
                        className="responsive-tag-filter-hidden-body"
                        ref={hiddenRegionBodyRef}
                    >
                        <ul className="responsive-tag-filter-hidden-list flex flex-wrap gap-2">
                            {hiddenTags.map((tag) => (
                                <li
                                    aria-hidden={!isExpanded}
                                    className="responsive-tag-filter-hidden-item"
                                    data-motion-state={tagPresence.phase}
                                    inert={!isExpanded}
                                    key={tag.slug}
                                >
                                    <TagFilterLink
                                        activeSlug={activeSlug}
                                        href={getTagHref(tag)}
                                        tabIndex={isExpanded ? undefined : -1}
                                        tag={tag}
                                    />
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            ) : null}
        </div>
    );
}

type TwoLineTagCountOptions = {
    containerWidth: number;
    tagCount: number;
    tagItems: Element[];
    toggleItems: Element[];
};

function getTwoLineTagCount({
                                containerWidth,
                                tagCount,
                                tagItems,
                                toggleItems,
                            }: TwoLineTagCountOptions): number {
    if (containerWidth <= 0 || tagItems.length < tagCount) {
        return tagCount;
    }

    const tagWidths = tagItems.map((item) => item.getBoundingClientRect().width);
    const toggleWidths = new Map(
        toggleItems.map((item) => [
            Number(item.getAttribute("data-overflow-measure")),
            item.getBoundingClientRect().width,
        ]),
    );
    const gap = getFlexColumnGap(toggleItems[0]?.parentElement ?? tagItems[0]?.parentElement);

    for (let count = tagCount; count >= 1; count -= 1) {
        const hiddenCount = tagCount - count;
        const widths = tagWidths.slice(0, count);

        if (hiddenCount > 0) {
            widths.push(toggleWidths.get(hiddenCount) ?? 0);
        }

        if (fitsWithinRows(widths, containerWidth, gap, 2)) {
            return count;
        }
    }

    return 1;
}

function getFlexColumnGap(element: Element | null): number {
    if (!element) {
        return 0;
    }

    const gap = Number.parseFloat(window.getComputedStyle(element).columnGap);
    return Number.isNaN(gap) ? 0 : gap;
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

type TagFilterLinkProps = {
    activeSlug?: string;
    href: string;
    tabIndex?: number;
    tag: TagItem;
};

function TagFilterLink({activeSlug, href, tabIndex, tag}: TagFilterLinkProps) {
    return (
        <IntentPrefetchLink
            aria-label={
                tag.slug === activeSlug
                    ? `${tag.name} 태그 선택됨`
                    : undefined
            }
            className="tag-link"
            data-active={tag.slug === activeSlug ? "true" : undefined}
            href={href}
            tabIndex={tabIndex}
            transitionTypes={["tag-filter"]}
        >
            {tag.name}
        </IntentPrefetchLink>
    );
}
