"use client";

import {type ComponentPropsWithoutRef, type SyntheticEvent, useEffect, useRef, useState,} from "react";

import {cn} from "@/lib/utils/class-name";

type MarkdownImageOrientation = "landscape" | "portrait" | null;
type MarkdownImageProps = ComponentPropsWithoutRef<"img">;

export function MarkdownImage({alt = "", className, onLoad, ...props}: MarkdownImageProps) {
    const imageRef = useRef<HTMLImageElement>(null);
    const [orientation, setOrientation] = useState<MarkdownImageOrientation>(null);

    useEffect(() => {
        const image = imageRef.current;

        if (image?.complete) {
            setOrientation(getImageOrientation(image));
        }
    }, [props.src]);

    function handleLoad(event: SyntheticEvent<HTMLImageElement>) {
        setOrientation(getImageOrientation(event.currentTarget));
        onLoad?.(event);
    }

    return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
            {...props}
            alt={alt}
            className={cn(
                className,
                orientation ? `prose-system-image--${orientation}` : undefined,
            )}
            data-orientation={orientation ?? undefined}
            onLoad={handleLoad}
            ref={imageRef}
        />
    );
}

function getImageOrientation(image: HTMLImageElement): MarkdownImageOrientation {
    if (image.naturalHeight === 0 || image.naturalWidth === 0) {
        return null;
    }

    return image.naturalHeight > image.naturalWidth ? "portrait" : "landscape";
}
