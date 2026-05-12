"use client";

import {Close, Search} from "@carbon/icons-react";
import {useRouter} from "next/navigation";
import {useCallback, useEffect, useId, useRef, useState} from "react";

import {cn} from "@/lib/utils/class-name";

import {usePresenceTransition} from "./use-presence-transition";

const maxHeaderSearchLength = 120;

type SiteSearchProps = {
    onOpen?: () => void;
};

export function SiteSearch({onOpen}: SiteSearchProps) {
    const router = useRouter();
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState("");
    const inputRef = useRef<HTMLInputElement>(null);
    const rootRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const searchId = useId();
    const searchPresence = usePresenceTransition(isOpen, {durationMs: 180});

    const closeSearch = useCallback(
        (options: { restoreFocus?: boolean } = {}) => {
            setIsOpen(false);

            if (options.restoreFocus) {
                window.requestAnimationFrame(() => {
                    triggerRef.current?.focus();
                });
            }
        },
        [],
    );

    useEffect(() => {
        if (!isOpen || !searchPresence.isMounted) {
            return;
        }

        inputRef.current?.focus();
    }, [isOpen, searchPresence.isMounted]);

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        function handlePointerDown(event: PointerEvent) {
            if (!rootRef.current?.contains(event.target as Node)) {
                closeSearch();
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                if (query.length > 0) {
                    setQuery("");
                    inputRef.current?.focus();
                    return;
                }

                closeSearch({restoreFocus: true});
            }
        }

        window.addEventListener("pointerdown", handlePointerDown);
        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("pointerdown", handlePointerDown);
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [closeSearch, isOpen, query]);

    function openSearch() {
        setQuery("");
        setIsOpen(true);
        onOpen?.();
    }

    function handleTriggerClick() {
        openSearch();
    }

    function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        submitSearch();
    }

    function submitSearch() {
        const normalizedQuery = normalizeHeaderSearchQuery(query);
        const nextHref =
            normalizedQuery.length > 0
                ? `/search?q=${encodeURIComponent(normalizedQuery)}`
                : "/search";

        setQuery(normalizedQuery);
        closeSearch();
        router.push(nextHref);
    }

    function handleInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
        if (event.key === "Enter") {
            event.preventDefault();
            submitSearch();
            return;
        }

        if (event.key === "Escape" && query.length > 0) {
            event.preventDefault();
            event.stopPropagation();
            setQuery("");
            inputRef.current?.focus();
        }
    }

    function handleClear() {
        setQuery("");
        inputRef.current?.focus();
    }

    return (
        <div
            aria-label="Site search"
            className="site-search"
            ref={rootRef}
            role="group"
        >
            <button
                aria-controls={searchId}
                aria-expanded={isOpen}
                aria-hidden={isOpen ? true : undefined}
                aria-label="Search"
                className={cn(
                    "site-shell-action-button site-search-trigger",
                    isOpen && "is-search-open",
                )}
                onClick={handleTriggerClick}
                ref={triggerRef}
                tabIndex={isOpen ? -1 : undefined}
                type="button"
            >
                <Search aria-hidden="true" className="site-shell-action-icon" size={16}/>
            </button>
            {searchPresence.isMounted ? (
                <form
                    aria-hidden={!isOpen}
                    aria-label="Site search"
                    className="site-search-panel"
                    data-motion-state={searchPresence.phase}
                    id={searchId}
                    inert={!isOpen}
                    onSubmit={handleSubmit}
                    role="search"
                >
                    <button
                        aria-label="Search"
                        className="site-search-submit"
                        type="submit"
                    >
                        <Search aria-hidden="true" size={16}/>
                    </button>
                    <label className="sr-only" htmlFor={`${searchId}-input`}>
                        Search
                    </label>
                    <input
                        autoComplete="off"
                        className="site-search-input"
                        id={`${searchId}-input`}
                        maxLength={maxHeaderSearchLength}
                        onChange={(event) => setQuery(event.target.value)}
                        onKeyDown={handleInputKeyDown}
                        placeholder="Search"
                        ref={inputRef}
                        type="search"
                        value={query}
                    />
                    {query.length > 0 ? (
                        <button
                            aria-label="Clear search input"
                            className="site-search-clear"
                            onClick={handleClear}
                            type="button"
                        >
                            <Close aria-hidden="true" size={16}/>
                        </button>
                    ) : null}
                </form>
            ) : null}
        </div>
    );
}

function normalizeHeaderSearchQuery(value: string): string {
    return value
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, maxHeaderSearchLength)
        .trim();
}
