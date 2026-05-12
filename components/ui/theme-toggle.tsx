"use client";

import {Checkmark, Moon, Sun} from "@carbon/icons-react";
import {useEffect, useRef, useState, useSyncExternalStore} from "react";

import {cn} from "@/lib/utils/class-name";

import {usePresenceTransition} from "./use-presence-transition";

type ThemePreference = "dark" | "light" | "system";
type ResolvedTheme = "dark" | "light";

const storageKey = "joonseo-theme";
const themeChangeEvent = "joonseo-theme-change";
const preferences: ThemePreference[] = ["system", "light", "dark"];

export function ThemeToggle() {
    const [isOpen, setIsOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const menuPresence = usePresenceTransition(isOpen, {durationMs: 180});
    const themeSnapshot = useSyncExternalStore(
        subscribeToThemePreference,
        getThemeSnapshot,
        getServerThemeSnapshot,
    );
    const [preference, resolvedTheme] = parseThemeSnapshot(themeSnapshot);

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        function handlePointerDown(event: PointerEvent) {
            if (!rootRef.current?.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setIsOpen(false);
                triggerRef.current?.focus();
            }
        }

        window.addEventListener("pointerdown", handlePointerDown);
        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("pointerdown", handlePointerDown);
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen]);

    function handleSelect(nextPreference: ThemePreference) {
        try {
            window.localStorage.setItem(storageKey, nextPreference);
        } catch {
            // localStorage may be unavailable in private or restricted contexts.
        }

        applyTheme(nextPreference);
        window.dispatchEvent(new Event(themeChangeEvent));
        setIsOpen(false);
    }

    return (
        <div
            aria-label="Theme"
            className="site-theme-toggle"
            ref={rootRef}
            role="group"
            suppressHydrationWarning
        >
            <button
                aria-expanded={isOpen}
                aria-haspopup="menu"
                aria-label={`Theme: ${preference}, ${resolvedTheme}`}
                className={cn(
                    "site-shell-action-button site-theme-trigger",
                    isOpen && "is-open",
                )}
                onClick={() => setIsOpen((current) => !current)}
                ref={triggerRef}
                type="button"
            >
                <ThemeIcon preference={preference} resolvedTheme={resolvedTheme} size={16}/>
            </button>
            {menuPresence.isMounted ? (
                <div
                    aria-hidden={!isOpen}
                    aria-label="Theme"
                    className="site-theme-menu"
                    data-motion-state={menuPresence.phase}
                    inert={!isOpen}
                    role="menu"
                >
                    {preferences.map((item) => {
                        const isSelected = item === preference;

                        return (
                            <button
                                aria-checked={isSelected}
                                className={cn(
                                    "site-theme-menu-button",
                                    isSelected && "is-selected",
                                )}
                                key={item}
                                onClick={() => handleSelect(item)}
                                role="menuitemradio"
                                type="button"
                            >
                                <Checkmark
                                    aria-hidden="true"
                                    className="site-theme-menu-indicator"
                                    size={16}
                                />
                                <span>{item}</span>
                            </button>
                        );
                    })}
                </div>
            ) : null}
        </div>
    );
}

function ThemeIcon({
                       preference,
                       resolvedTheme,
                       size,
                   }: {
    preference: ThemePreference;
    resolvedTheme: ResolvedTheme;
    size: number;
}) {
    const iconTheme = preference === "system" ? resolvedTheme : preference;

    if (iconTheme === "light") {
        return <Sun aria-hidden="true" className="site-theme-icon" size={size}/>;
    }

    return <Moon aria-hidden="true" className="site-theme-icon" size={size}/>;
}

function subscribeToThemePreference(onStoreChange: () => void): () => void {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    function handleSystemChange() {
        if (getStoredPreference() === "system") {
            applyTheme("system");
        }

        onStoreChange();
    }

    window.addEventListener(themeChangeEvent, onStoreChange);
    window.addEventListener("storage", onStoreChange);
    mediaQuery.addEventListener("change", handleSystemChange);

    return () => {
        window.removeEventListener(themeChangeEvent, onStoreChange);
        window.removeEventListener("storage", onStoreChange);
        mediaQuery.removeEventListener("change", handleSystemChange);
    };
}

function getServerThemeSnapshot(): string {
    return "system:light";
}

function getThemeSnapshot(): string {
    const preference = getStoredPreference();
    return `${preference}:${resolveTheme(preference)}`;
}

function parseThemeSnapshot(snapshot: string): [ThemePreference, ResolvedTheme] {
    const [preference, resolvedTheme] = snapshot.split(":");

    return [
        preference === "dark" || preference === "light" || preference === "system"
            ? preference
            : "system",
        resolvedTheme === "dark" ? "dark" : "light",
    ];
}

function getStoredPreference(): ThemePreference {
    try {
        const stored = window.localStorage.getItem(storageKey);

        if (stored === "dark" || stored === "light" || stored === "system") {
            return stored;
        }
    } catch {
        // localStorage may be unavailable in private or restricted contexts.
    }

    return "system";
}

function applyTheme(preference: ThemePreference) {
    const root = document.documentElement;

    root.dataset.theme = resolveTheme(preference);
    root.dataset.themePreference = preference;
}

function resolveTheme(preference: ThemePreference): ResolvedTheme {
    const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

    return preference === "system"
        ? systemDark
            ? "dark"
            : "light"
        : preference;
}
