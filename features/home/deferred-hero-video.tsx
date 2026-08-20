"use client";

import {useEffect, useRef, useState} from "react";

export function DeferredHeroVideo() {
    const [canLoadVideo, setCanLoadVideo] = useState(false);
    const [isVideoReady, setIsVideoReady] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);
    const videoFrameCallbackRef = useRef<number | null>(null);

    useEffect(() => {
        const connection = navigator as Navigator & {
            connection?: {saveData?: boolean};
        };

        if (
            connection.connection?.saveData ||
            window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
            return;
        }

        const enableVideo = () => setCanLoadVideo(true);

        if (document.readyState === "complete") {
            enableVideo();
        } else {
            window.addEventListener("load", enableVideo, {once: true});
        }

        return () => {
            window.removeEventListener("load", enableVideo);
        };
    }, []);

    useEffect(() => {
        const video = videoRef.current;

        if (!canLoadVideo || !video) {
            return;
        }

        video.load();
        void video.play().catch(() => {
            // The poster remains visible when autoplay is unavailable.
        });
    }, [canLoadVideo]);

    useEffect(() => () => {
        const video = videoRef.current;

        if (video && videoFrameCallbackRef.current !== null) {
            video.cancelVideoFrameCallback(videoFrameCallbackRef.current);
        }
    }, []);

    const handleLoadedData = () => {
        const video = videoRef.current;

        if (!video) {
            return;
        }

        if (typeof video.requestVideoFrameCallback === "function") {
            if (videoFrameCallbackRef.current !== null) {
                video.cancelVideoFrameCallback(videoFrameCallbackRef.current);
            }

            videoFrameCallbackRef.current = video.requestVideoFrameCallback(() => {
                videoFrameCallbackRef.current = null;
                setIsVideoReady(true);
            });
            return;
        }

        setIsVideoReady(true);
    };

    return (
        <video
            className={`home-hero-video${isVideoReady ? " is-ready" : ""}`}
            loop
            muted
            onLoadedData={handleLoadedData}
            playsInline
            preload="none"
            ref={videoRef}
        >
            {canLoadVideo ? (
                <>
                    <source
                        media="(min-width: 1024px)"
                        src="/media/home-hero-hq.mp4"
                        type="video/mp4"
                    />
                    <source src="/media/home-hero.mp4" type="video/mp4"/>
                </>
            ) : null}
        </video>
    );
}
