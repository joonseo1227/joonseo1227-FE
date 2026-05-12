"use client";

import {ChevronDown, ChevronUp} from "@carbon/icons-react";
import type {CSSProperties, HTMLAttributes, ReactNode} from "react";
import {Children, cloneElement, isValidElement, useEffect, useId, useRef, useState,} from "react";

import {cn} from "@/lib/utils/class-name";

import {usePresenceTransition} from "./use-presence-transition";

type TagOverflowProps = {
    children: ReactNode;
    count: number;
};

type HiddenRegionStyle = CSSProperties & {
    "--tag-overflow-hidden-size": string;
};

export function TagOverflow({children, count}: TagOverflowProps) {
    const [isExpanded, setIsExpanded] = useState(false);
    const [isHiddenRegionUnclipped, setIsHiddenRegionUnclipped] = useState(false);
    const [hiddenRegionBlockSize, setHiddenRegionBlockSize] = useState(0);
    const hiddenListId = useId();
    const hiddenListRef = useRef<HTMLUListElement>(null);
    const tagPresence = usePresenceTransition(isExpanded, {durationMs: 320});
    const ToggleIcon = isExpanded ? ChevronUp : ChevronDown;
    const hiddenRegionStyle: HiddenRegionStyle = {
        "--tag-overflow-hidden-size": `${hiddenRegionBlockSize}px`,
    };

    function handleToggleExpanded() {
        if (isExpanded) {
            setIsHiddenRegionUnclipped(false);
        }

        setIsExpanded((current) => !current);
    }

    function handleHiddenRegionAnimationEnd() {
        if (tagPresence.phase === "open") {
            setIsHiddenRegionUnclipped(true);
        }
    }

    useEffect(() => {
        const hiddenListElement = hiddenListRef.current;

        if (!hiddenListElement || !tagPresence.isMounted) {
            return;
        }

        const measuredHiddenListElement: HTMLUListElement = hiddenListElement;
        let animationFrame = 0;

        function updateHiddenRegionBlockSize() {
            cancelAnimationFrame(animationFrame);

            animationFrame = requestAnimationFrame(() => {
                const nextBlockSize = Math.ceil(measuredHiddenListElement.scrollHeight);

                setHiddenRegionBlockSize((currentBlockSize) =>
                    currentBlockSize === nextBlockSize
                        ? currentBlockSize
                        : nextBlockSize,
                );
            });
        }

        updateHiddenRegionBlockSize();

        const resizeObserver = new ResizeObserver(updateHiddenRegionBlockSize);
        resizeObserver.observe(measuredHiddenListElement);

        return () => {
            cancelAnimationFrame(animationFrame);
            resizeObserver.disconnect();
        };
    }, [children, count, tagPresence.isMounted]);

    return (
        <>
            <li>
                <button
                    aria-controls={hiddenListId}
                    aria-expanded={isExpanded}
                    aria-label={
                        isExpanded ? "태그 목록 접기" : `그 외 태그 ${count}개 보기`
                    }
                    className="tag-link tag-overflow-button"
                    onClick={handleToggleExpanded}
                    type="button"
                >
                    {isExpanded ? "접기" : `+${count}`}
                    <ToggleIcon aria-hidden="true" className="ml-1" size={14}/>
                </button>
            </li>
            {tagPresence.isMounted ? (
                <li
                    aria-hidden={!isExpanded}
                    className="tag-overflow-region-item"
                    inert={!isExpanded}
                >
                    <div
                        className="tag-overflow-hidden-region"
                        data-overflow-state={
                            isHiddenRegionUnclipped ? "unclipped" : undefined
                        }
                        data-motion-state={tagPresence.phase}
                        id={hiddenListId}
                        onAnimationEnd={handleHiddenRegionAnimationEnd}
                        style={hiddenRegionStyle}
                    >
                        <ul
                            className="tag-overflow-hidden-list flex flex-wrap gap-2"
                            ref={hiddenListRef}
                        >
                            {renderAnimatedTagItems({
                                children,
                                isInteractive: isExpanded,
                                phase: tagPresence.phase,
                            })}
                        </ul>
                    </div>
                </li>
            ) : null}
        </>
    );
}

type AnimatedTagItemsOptions = {
    children: ReactNode;
    isInteractive: boolean;
    phase: string;
};

type AnimatedTagItemProps = HTMLAttributes<HTMLElement> & {
    "data-motion-state"?: string;
    inert?: boolean;
};

function renderAnimatedTagItems({
                                    children,
                                    isInteractive,
                                    phase,
                                }: AnimatedTagItemsOptions) {
    return Children.map(children, (child) => {
        if (!isValidElement<AnimatedTagItemProps>(child)) {
            return child;
        }

        return cloneElement(child, {
            "aria-hidden": !isInteractive,
            className: cn("tag-overflow-item", child.props.className),
            "data-motion-state": phase,
            inert: !isInteractive,
        });
    });
}
