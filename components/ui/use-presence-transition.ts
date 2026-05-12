"use client";

import {useEffect, useState} from "react";

export type PresenceTransitionPhase = "closed" | "entering" | "open" | "closing";

type PresenceTransitionOptions = {
    durationMs?: number;
};

const defaultPresenceDurationMs = 180;

export function usePresenceTransition(
    isOpen: boolean,
    {durationMs = defaultPresenceDurationMs}: PresenceTransitionOptions = {},
) {
    const [phase, setPhase] = useState<PresenceTransitionPhase>(
        isOpen ? "open" : "closed",
    );

    useEffect(() => {
        let animationFrame = 0;
        let closeTimeout = 0;

        if (isOpen) {
            if (phase === "open") {
                return;
            }

            animationFrame = window.requestAnimationFrame(() => {
                setPhase("open");
            });

            return () => {
                window.cancelAnimationFrame(animationFrame);
            };
        }

        if (phase === "closed") {
            return;
        }

        closeTimeout = window.setTimeout(() => {
            setPhase("closed");
        }, durationMs);

        return () => {
            window.clearTimeout(closeTimeout);
        };
    }, [durationMs, isOpen, phase]);

    const visiblePhase = getVisiblePresencePhase({isOpen, phase});

    return {
        isMounted: isOpen || phase !== "closed",
        phase: visiblePhase,
    };
}

function getVisiblePresencePhase({
                                     isOpen,
                                     phase,
                                 }: {
    isOpen: boolean;
    phase: PresenceTransitionPhase;
}): PresenceTransitionPhase {
    if (isOpen && phase !== "open") {
        return "entering";
    }

    if (!isOpen && phase !== "closed") {
        return "closing";
    }

    return phase;
}
