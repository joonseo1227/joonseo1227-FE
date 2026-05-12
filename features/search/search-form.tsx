"use client";

import {Close, Search} from "@carbon/icons-react";
import {useRouter} from "next/navigation";
import {useRef, useState} from "react";

type SearchFormProps = {
    initialQuery: string;
};

const maxSearchLength = 120;

export function SearchForm({initialQuery}: SearchFormProps) {
    const router = useRouter();
    const [query, setQuery] = useState(initialQuery);
    const inputRef = useRef<HTMLInputElement>(null);

    function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
        if (event.key === "Enter") {
            event.preventDefault();
            submitSearch();
            return;
        }

        if (event.key === "Escape" && query.length > 0) {
            event.preventDefault();
            setQuery("");
            inputRef.current?.focus();
        }
    }

    function handleClear() {
        setQuery("");
        inputRef.current?.focus();
    }

    function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        submitSearch();
    }

    function submitSearch() {
        const normalizedQuery = normalizeSearchFormQuery(query);
        const nextHref =
            normalizedQuery.length > 0
                ? `/search?q=${encodeURIComponent(normalizedQuery)}`
                : "/search";

        setQuery(normalizedQuery);
        router.push(nextHref);
    }

    return (
        <form
            action="/search"
            className="search-page-form"
            onSubmit={handleSubmit}
            role="search"
        >
            <button
                aria-label="검색 실행"
                className="search-page-submit"
                type="submit"
            >
                <Search aria-hidden="true" size={16}/>
            </button>
            <label className="sr-only" htmlFor="site-search-page-query">
                검색
            </label>
            <input
                autoComplete="off"
                className="search-page-input"
                id="site-search-page-query"
                maxLength={maxSearchLength}
                name="q"
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Posts, Works, Profile 검색"
                ref={inputRef}
                type="search"
                value={query}
            />
            {query.length > 0 ? (
                <button
                    aria-label="검색어 지우기"
                    className="search-page-clear"
                    onClick={handleClear}
                    type="button"
                >
                    <Close aria-hidden="true" size={16}/>
                </button>
            ) : null}
        </form>
    );
}

function normalizeSearchFormQuery(value: string): string {
    return value
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, maxSearchLength)
        .trim();
}
