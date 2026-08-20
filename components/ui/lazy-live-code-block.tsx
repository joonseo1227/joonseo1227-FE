"use client";

import dynamic from "next/dynamic";
import {useEffect, useMemo, useRef, useState} from "react";

import type {LiveCodeBlockProps} from "@/components/ui/live-code-block";

const DynamicLiveCodeBlock = dynamic(
    () => import("@/components/ui/live-code-block").then((module) => module.LiveCodeBlock),
    {ssr: false},
);

const DEFAULT_PLACEHOLDER_HEIGHT = 320;

export function LazyLiveCodeBlock(props: LiveCodeBlockProps) {
    const [shouldLoad, setShouldLoad] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const placeholderHeight = useMemo(
        () => getPlaceholderHeight(props.height),
        [props.height],
    );

    useEffect(() => {
        const container = containerRef.current;

        if (!container) {
            return;
        }

        const observer = new IntersectionObserver(([entry]) => {
            if (!entry?.isIntersecting) {
                return;
            }

            setShouldLoad(true);
            observer.disconnect();
        }, {
            rootMargin: "200px 0px",
            threshold: 0.01,
        });

        observer.observe(container);

        return () => observer.disconnect();
    }, []);

    return (
        <div
            data-live-code-deferred={shouldLoad ? undefined : "true"}
            ref={containerRef}
            style={{minHeight: placeholderHeight}}
        >
            {shouldLoad ? (
                <DynamicLiveCodeBlock {...props}/>
            ) : (
                <LiveCodePlaceholder {...props} height={placeholderHeight}/>
            )}
        </div>
    );
}

function LiveCodePlaceholder({
                                 code,
                                 height,
                                 view = "split",
                             }: Omit<LiveCodeBlockProps, "height"> & {height: number}) {
    return (
        <figure
            aria-label="라이브 코드 예제 로딩 대기"
            className={`live-code-block live-code-block--${view}`}
            data-status="deferred"
        >
            <div className="live-code-block-layout">
                <div className="live-code-block-preview" style={{height}}>
                    <span className="live-code-block-loading" aria-hidden="true"/>
                </div>
                {view === "split" ? (
                    <pre className="live-code-block-source"><code>{code}</code></pre>
                ) : null}
            </div>
        </figure>
    );
}

function getPlaceholderHeight(height: string | undefined) {
    if (!height) {
        return DEFAULT_PLACEHOLDER_HEIGHT;
    }

    const parsed = Number(height);

    return Number.isSafeInteger(parsed) && parsed > 0
        ? parsed
        : DEFAULT_PLACEHOLDER_HEIGHT;
}
