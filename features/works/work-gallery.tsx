"use client";

import Image from "next/image";
import type {CSSProperties, MouseEvent, PointerEvent} from "react";
import {useEffect, useId, useRef, useState} from "react";
import {ChevronLeft, ChevronRight, CloseLarge} from "@carbon/icons-react";

import type {WorkGalleryImage} from "@/lib/data/works";
import {cn} from "@/lib/utils/class-name";

type WorkGalleryProps = {
    images: WorkGalleryImage[];
};

type LightboxPointerStart = {
    pointerId: number;
    time: number;
    x: number;
    y: number;
};

type LightboxSlide = {
    image: WorkGalleryImage;
    position: "current" | "next" | "previous";
};

const LIGHTBOX_SWIPE_ANIMATION_MS = 360;
const LIGHTBOX_WIDE_MEDIA_QUERY = "(min-width: 64rem) and (min-aspect-ratio: 4 / 3)";
const LIGHTBOX_WIDE_SWIPE_DISTANCE_RATIO = 0.64;
const LIGHTBOX_WIDE_SWIPE_MIN_DISTANCE = 640;
const LIGHTBOX_WIDE_SWIPE_MAX_DISTANCE = 1152;
const LIGHTBOX_STAGE_STYLE: CSSProperties = {
    maskImage: "none",
    WebkitMaskImage: "none",
};

export function WorkGallery({images}: WorkGalleryProps) {
    const [activeIndex, setActiveIndex] = useState<number | null>(null);
    const [controlsVisible, setControlsVisible] = useState(true);
    const [dragOffset, setDragOffset] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const [isSwipeAnimating, setIsSwipeAnimating] = useState(false);
    const lightboxTitleId = useId();
    const lightboxCaptionId = useId();
    const activeIndexRef = useRef<number | null>(null);
    const closeButtonRef = useRef<HTMLButtonElement>(null);
    const closeGalleryRef = useRef<() => void>(() => {
    });
    const lightboxRef = useRef<HTMLDivElement>(null);
    const lightboxStageRef = useRef<HTMLDivElement>(null);
    const animateToAdjacentImageRef = useRef<(direction: "next" | "previous") => void>(() => {
    });
    const showControlsRef = useRef<(autoHide?: boolean) => void>(() => {
    });
    const thumbnailRefs = useRef<Array<HTMLButtonElement | null>>([]);
    const controlsTimerRef = useRef<number | null>(null);
    const isDraggingRef = useRef(false);
    const pointerStartRef = useRef<LightboxPointerStart | null>(null);
    const suppressSurfaceClickRef = useRef(false);
    const swipeAnimationTimerRef = useRef<number | null>(null);
    const activeImage = activeIndex === null ? null : images[activeIndex];
    const hasMultipleImages = images.length > 1;
    const lightboxSlides = activeImage && activeIndex !== null
        ? getLightboxSlides(images, activeIndex)
        : [];

    animateToAdjacentImageRef.current = animateToAdjacentImage;
    closeGalleryRef.current = closeGallery;
    showControlsRef.current = showControls;

    useEffect(() => {
        activeIndexRef.current = activeIndex;
    }, [activeIndex]);

    useEffect(() => {
        if (activeIndex === null) {
            return;
        }

        lightboxRef.current?.focus();
        showControlsRef.current();

        function handleKeyDown(event: KeyboardEvent) {
            showControlsRef.current(false);

            if (event.key === "Escape") {
                closeGalleryRef.current();
                return;
            }

            if (event.key === "Tab") {
                trapLightboxFocus(event);
                return;
            }

            if (hasMultipleImages && event.key === "ArrowLeft") {
                event.preventDefault();
                animateToAdjacentImageRef.current("previous");
            }

            if (hasMultipleImages && event.key === "ArrowRight") {
                event.preventDefault();
                animateToAdjacentImageRef.current("next");
            }
        }

        const previousBodyOverflow = document.body.style.overflow;

        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", handleKeyDown);

        return () => {
            clearControlsTimer();
            clearSwipeAnimationTimer();
            document.body.style.overflow = previousBodyOverflow;
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [activeIndex, hasMultipleImages, images.length]);

    function openGallery(index: number) {
        activeIndexRef.current = index;
        setControlsVisible(true);
        setDragOffset(0);
        isDraggingRef.current = false;
        setIsDragging(false);
        setIsSwipeAnimating(false);
        setActiveIndex(index);
    }

    function closeGallery() {
        const indexToFocus = activeIndexRef.current;

        activeIndexRef.current = null;
        clearControlsTimer();
        clearSwipeAnimationTimer();
        pointerStartRef.current = null;
        suppressSurfaceClickRef.current = false;
        setControlsVisible(true);
        setDragOffset(0);
        isDraggingRef.current = false;
        setIsDragging(false);
        setIsSwipeAnimating(false);
        setActiveIndex(null);

        if (indexToFocus !== null) {
            window.requestAnimationFrame(() => {
                thumbnailRefs.current[indexToFocus]?.focus();
            });
        }
    }

    function clearControlsTimer() {
        if (controlsTimerRef.current !== null) {
            window.clearTimeout(controlsTimerRef.current);
            controlsTimerRef.current = null;
        }
    }

    function clearSwipeAnimationTimer() {
        if (swipeAnimationTimerRef.current !== null) {
            window.clearTimeout(swipeAnimationTimerRef.current);
            swipeAnimationTimerRef.current = null;
        }
    }

    function showControls(autoHide = true) {
        setControlsVisible(true);
        clearControlsTimer();

        if (autoHide) {
            controlsTimerRef.current = window.setTimeout(() => {
                setControlsVisible(false);
                controlsTimerRef.current = null;
            }, 1600);
        }
    }

    function handleLightboxPointerDown(event: PointerEvent<HTMLDivElement>) {
        showControls();

        if (!hasMultipleImages || event.button !== 0 || isControlElement(event.target)) {
            return;
        }

        clearSwipeAnimationTimer();
        setIsSwipeAnimating(false);

        pointerStartRef.current = {
            pointerId: event.pointerId,
            time: Date.now(),
            x: event.clientX,
            y: event.clientY,
        };
    }

    function handleLightboxPointerMove(event: PointerEvent<HTMLDivElement>) {
        const start = pointerStartRef.current;

        if (!start || start.pointerId !== event.pointerId) {
            showControls();
            return;
        }

        const deltaX = event.clientX - start.x;
        const deltaY = event.clientY - start.y;

        if (Math.abs(deltaX) < 4 || Math.abs(deltaX) < Math.abs(deltaY)) {
            return;
        }

        const swipeDistance = getLightboxSwipeDistance();

        if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.setPointerCapture(event.pointerId);
        }

        clearControlsTimer();
        suppressSurfaceClickRef.current = true;
        setControlsVisible(false);
        isDraggingRef.current = true;
        setIsDragging(true);
        setDragOffset(clamp(deltaX, -swipeDistance, swipeDistance));
    }

    function handleLightboxPointerUp(event: PointerEvent<HTMLDivElement>) {
        const start = pointerStartRef.current;

        pointerStartRef.current = null;

        if (!hasMultipleImages || !start || start.pointerId !== event.pointerId || isControlElement(event.target)) {
            return;
        }

        const deltaX = event.clientX - start.x;
        const deltaY = event.clientY - start.y;
        const elapsed = Date.now() - start.time;

        if (Math.abs(deltaX) > 8 || Math.abs(deltaY) > 8) {
            suppressSurfaceClickRef.current = true;
        }

        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
        }

        if (!isDraggingRef.current) {
            showControls();
            return;
        }

        if (!shouldCompleteSwipe(deltaX, deltaY, elapsed)) {
            animateBackToCurrentImage();
            return;
        }

        animateToAdjacentImage(deltaX < 0 ? "next" : "previous");
    }

    function handleLightboxPointerCancel() {
        pointerStartRef.current = null;
        animateBackToCurrentImage();
    }

    function handleLightboxPointerLeave() {
        showControls();
    }

    function handleLightboxSurfaceClick(event: MouseEvent<HTMLDivElement>) {
        if (suppressSurfaceClickRef.current) {
            suppressSurfaceClickRef.current = false;
            return;
        }

        if (hasMultipleImages) {
            showControls();
        }

        if (isPointInsideCurrentLightboxMedia(lightboxRef.current, event.clientX, event.clientY)) {
            return;
        }

        if (isInteractiveLightboxElement(event.target)) {
            return;
        }

        closeGallery();
    }

    function getLightboxStageWidth(): number {
        return Math.max(lightboxStageRef.current?.clientWidth ?? window.innerWidth, 1);
    }

    function getLightboxSwipeDistance(): number {
        const stageWidth = getLightboxStageWidth();

        if (!window.matchMedia(LIGHTBOX_WIDE_MEDIA_QUERY).matches) {
            return stageWidth;
        }

        return Math.min(
            stageWidth,
            clamp(
                stageWidth * LIGHTBOX_WIDE_SWIPE_DISTANCE_RATIO,
                LIGHTBOX_WIDE_SWIPE_MIN_DISTANCE,
                LIGHTBOX_WIDE_SWIPE_MAX_DISTANCE,
            ),
        );
    }

    function animateToAdjacentImage(direction: "next" | "previous") {
        const swipeDistance = getLightboxSwipeDistance();

        clearSwipeAnimationTimer();
        isDraggingRef.current = false;
        setIsDragging(false);
        setIsSwipeAnimating(true);
        setDragOffset(direction === "next" ? -swipeDistance : swipeDistance);

        swipeAnimationTimerRef.current = window.setTimeout(() => {
            setActiveIndex((currentIndex) => {
                if (currentIndex === null) {
                    return currentIndex;
                }

                return direction === "next"
                    ? getNextIndex(currentIndex, images.length)
                    : getPreviousIndex(currentIndex, images.length);
            });
            setIsSwipeAnimating(false);
            setDragOffset(0);
            showControls();
            swipeAnimationTimerRef.current = null;
        }, LIGHTBOX_SWIPE_ANIMATION_MS);
    }

    function animateBackToCurrentImage() {
        clearSwipeAnimationTimer();
        isDraggingRef.current = false;
        setIsDragging(false);
        setIsSwipeAnimating(true);
        setDragOffset(0);

        swipeAnimationTimerRef.current = window.setTimeout(() => {
            setIsSwipeAnimating(false);
            showControls();
            swipeAnimationTimerRef.current = null;
        }, LIGHTBOX_SWIPE_ANIMATION_MS);
    }

    function trapLightboxFocus(event: KeyboardEvent) {
        const focusableElements = getFocusableElements(lightboxRef.current);

        if (focusableElements.length === 0) {
            return;
        }

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (event.shiftKey && document.activeElement === firstElement) {
            event.preventDefault();
            lastElement.focus();
            return;
        }

        if (!event.shiftKey && document.activeElement === lastElement) {
            event.preventDefault();
            firstElement.focus();
        }
    }

    if (images.length === 0) {
        return null;
    }

    return (
        <>
            <div className="work-gallery-grid">
                {images.map((image, index) => (
                    <button
                        aria-label={`${image.altText} 크게 보기 (${index + 1}/${images.length})`}
                        className={cn(
                            "work-gallery-thumbnail",
                            image.orientation === "landscape" && "work-gallery-thumbnail--landscape",
                            image.orientation === "portrait" && "work-gallery-thumbnail--portrait",
                            image.orientation === "square" && "work-gallery-thumbnail--square",
                        )}
                        key={`${image.displayOrder}-${image.imageUrl}`}
                        onClick={() => openGallery(index)}
                        ref={(element) => {
                            thumbnailRefs.current[index] = element;
                        }}
                        style={getThumbnailStyle(image, images.length)}
                        type="button"
                    >
                        <Image
                            alt={image.altText}
                            className="work-gallery-thumbnail-image"
                            height={image.height}
                            loading="lazy"
                            sizes={getThumbnailSizes(image)}
                            src={image.imageUrl}
                            unoptimized
                            width={image.width}
                        />
                        {image.caption ? (
                            <span className="work-gallery-caption">{image.caption}</span>
                        ) : null}
                    </button>
                ))}
            </div>

            {activeImage ? (
                <div
                    className="work-gallery-lightbox"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            closeGallery();
                        }
                    }}
                >
                    <div
                        aria-describedby={activeImage.caption ? lightboxCaptionId : undefined}
                        aria-labelledby={lightboxTitleId}
                        aria-modal="true"
                        className={cn(
                            "work-gallery-lightbox-panel",
                            !controlsVisible && "work-gallery-lightbox-panel--controls-hidden",
                        )}
                        onClick={handleLightboxSurfaceClick}
                        onMouseDown={(event) => {
                            if (event.target === event.currentTarget) {
                                closeGallery();
                            }
                        }}
                        onPointerCancel={handleLightboxPointerCancel}
                        onPointerDown={handleLightboxPointerDown}
                        onPointerLeave={handleLightboxPointerLeave}
                        onPointerMove={handleLightboxPointerMove}
                        onPointerUp={handleLightboxPointerUp}
                        ref={lightboxRef}
                        role="dialog"
                        tabIndex={-1}
                    >
                        <h2 className="sr-only" id={lightboxTitleId}>갤러리 이미지 보기</h2>

                        <div
                            className={cn(
                                "work-gallery-lightbox-stage",
                                hasMultipleImages && "work-gallery-lightbox-stage--carousel",
                            )}
                            ref={lightboxStageRef}
                            style={hasMultipleImages ? LIGHTBOX_STAGE_STYLE : undefined}
                        >
                            <div
                                className={cn(
                                    "work-gallery-lightbox-track",
                                    hasMultipleImages && "work-gallery-lightbox-track--carousel",
                                    isDragging && "work-gallery-lightbox-track--dragging",
                                    isSwipeAnimating && "work-gallery-lightbox-track--settling",
                                )}
                                style={getLightboxTrackStyle(dragOffset)}
                            >
                                {lightboxSlides.map((slide) => (
                                    <figure
                                        aria-hidden={slide.position !== "current"}
                                        className={cn(
                                            "work-gallery-lightbox-figure",
                                            `work-gallery-lightbox-figure--${slide.position}`,
                                        )}
                                        key={getLightboxSlideKey(slide, lightboxSlides)}
                                    >
                                        <Image
                                            alt={slide.position === "current" ? slide.image.altText : ""}
                                            className="work-gallery-lightbox-image"
                                            fetchPriority={slide.position === "current" ? "high" : "auto"}
                                            height={slide.image.height}
                                            loading={slide.position === "current" ? "eager" : "lazy"}
                                            sizes="100vw"
                                            src={slide.image.imageUrl}
                                            unoptimized
                                            width={slide.image.width}
                                        />
                                        {slide.position === "current" && slide.image.caption ? (
                                            <figcaption className="work-gallery-lightbox-caption"
                                                        id={lightboxCaptionId}>
                                                {slide.image.caption}
                                            </figcaption>
                                        ) : null}
                                    </figure>
                                ))}
                            </div>
                        </div>

                        <div className="work-gallery-lightbox-controls">
                            <button
                                aria-label="갤러리 닫기"
                                className="work-gallery-lightbox-action work-gallery-lightbox-close"
                                onClick={closeGallery}
                                ref={closeButtonRef}
                                type="button"
                            >
                                <CloseLarge aria-hidden="true" size={16}/>
                            </button>
                        </div>

                        {hasMultipleImages ? (
                            <div className="work-gallery-lightbox-navigation" aria-label="갤러리 이미지 이동">
                                <button
                                    aria-label="이전 이미지"
                                    className="work-gallery-lightbox-action work-gallery-lightbox-step"
                                    onClick={() => animateToAdjacentImage("previous")}
                                    type="button"
                                >
                                    <ChevronLeft aria-hidden="true" size={16}/>
                                </button>
                                <p aria-live="polite" className="work-gallery-lightbox-status">
                                    {(activeIndex ?? 0) + 1} / {images.length}
                                </p>
                                <button
                                    aria-label="다음 이미지"
                                    className="work-gallery-lightbox-action work-gallery-lightbox-step"
                                    onClick={() => animateToAdjacentImage("next")}
                                    type="button"
                                >
                                    <ChevronRight aria-hidden="true" size={16}/>
                                </button>
                            </div>
                        ) : null}
                    </div>
                </div>
            ) : null}
        </>
    );
}

function getThumbnailStyle(
    image: WorkGalleryImage,
    imageCount: number,
): CSSProperties {
    const ratio = image.width / image.height;
    const isSingleImage = imageCount === 1;

    return {
        aspectRatio: `${image.width} / ${image.height}`,
        "--work-gallery-basis-desktop": getDesktopThumbnailBasis(ratio, isSingleImage),
        "--work-gallery-basis-mobile": getMobileThumbnailBasis(ratio, isSingleImage),
    } as CSSProperties;
}

function getLightboxTrackStyle(dragOffset: number): CSSProperties {
    return {
        "--work-gallery-drag-offset": `${dragOffset}px`,
    } as CSSProperties;
}

function getLightboxSlides(images: WorkGalleryImage[], activeIndex: number): LightboxSlide[] {
    if (images.length <= 1) {
        return [{image: images[activeIndex], position: "current"}];
    }

    return [
        {image: images[getPreviousIndex(activeIndex, images.length)], position: "previous"},
        {image: images[activeIndex], position: "current"},
        {image: images[getNextIndex(activeIndex, images.length)], position: "next"},
    ];
}

function getLightboxSlideKey(slide: LightboxSlide, slides: LightboxSlide[]): string {
    const imageKey = `${slide.image.displayOrder}-${slide.image.imageUrl}`;
    const hasDuplicateSlide = slides.some((candidate) => (
        candidate.position !== slide.position
        && candidate.image.displayOrder === slide.image.displayOrder
        && candidate.image.imageUrl === slide.image.imageUrl
    ));

    return hasDuplicateSlide ? `${slide.position}-${imageKey}` : imageKey;
}

function getThumbnailSizes(image: WorkGalleryImage): string {
    const ratio = image.width / image.height;

    if (ratio >= 2.1) {
        return "(max-width: 1024px) calc(100vw - 32px), 784px";
    }

    if (ratio >= 1.25) {
        return "(max-width: 767px) calc(100vw - 32px), (max-width: 1024px) 50vw, 392px";
    }

    if (ratio < 0.55) {
        return "(max-width: 767px) calc((100vw - 40px) / 2), (max-width: 1024px) 25vw, 196px";
    }

    return "(max-width: 767px) calc((100vw - 40px) / 2), (max-width: 1024px) calc((100vw - 64px) / 3), 240px";
}

function getMobileThumbnailBasis(ratio: number, isSingleImage: boolean): string {
    if (isSingleImage || ratio >= 1.25) {
        return "100%";
    }

    return "calc((100% - 0.5rem) / 2)";
}

function getDesktopThumbnailBasis(ratio: number, isSingleImage: boolean): string {
    if (isSingleImage && ratio >= 1.1) {
        return "100%";
    }

    if (ratio >= 2.1) {
        return "100%";
    }

    if (ratio >= 1.25) {
        return "calc((100% - 0.75rem) / 2)";
    }

    if (ratio < 0.55) {
        return "calc((100% - 2.25rem) / 4)";
    }

    return "calc((100% - 1.5rem) / 3)";
}

function getPreviousIndex(currentIndex: number, imageCount: number): number {
    return (currentIndex - 1 + imageCount) % imageCount;
}

function getNextIndex(currentIndex: number, imageCount: number): number {
    return (currentIndex + 1) % imageCount;
}

function isControlElement(target: EventTarget): boolean {
    return target instanceof Element && Boolean(target.closest("button"));
}

function isPointInsideCurrentLightboxMedia(
    container: HTMLElement | null,
    clientX: number,
    clientY: number,
): boolean {
    if (!container) {
        return false;
    }

    const mediaElements = container.querySelectorAll<HTMLElement>(
        ".work-gallery-lightbox-figure--current .work-gallery-lightbox-image, "
        + ".work-gallery-lightbox-figure--current .work-gallery-lightbox-caption",
    );

    return Array.from(mediaElements).some((element) => {
        const rect = element.getBoundingClientRect();

        return clientX >= rect.left
            && clientX <= rect.right
            && clientY >= rect.top
            && clientY <= rect.bottom;
    });
}

function isInteractiveLightboxElement(target: EventTarget): boolean {
    return target instanceof Element
        && Boolean(target.closest(
            "button, .work-gallery-lightbox-image, .work-gallery-lightbox-caption",
        ));
}

function shouldCompleteSwipe(deltaX: number, deltaY: number, elapsedMs: number): boolean {
    const absoluteX = Math.abs(deltaX);
    const absoluteY = Math.abs(deltaY);
    const velocity = absoluteX / Math.max(elapsedMs, 1);

    return (
        elapsedMs <= 900
        && absoluteX >= 48
        && absoluteX >= absoluteY * 1.25
        && (absoluteX >= 72 || velocity >= 0.75)
    );
}

function clamp(value: number, min: number, max: number): number {
    return Math.min(Math.max(value, min), max);
}

function getFocusableElements(container: HTMLElement | null): HTMLElement[] {
    if (!container) {
        return [];
    }

    return Array.from(
        container.querySelectorAll<HTMLElement>(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ),
    ).filter((element) => !element.hasAttribute("disabled") && element.getAttribute("aria-hidden") !== "true");
}
