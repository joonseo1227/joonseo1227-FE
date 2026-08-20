import {EmptyState} from "@/components/ui/empty-state";
import {IntentPrefetchLink} from "@/components/ui/intent-prefetch-link";
import {PageHeader} from "@/components/ui/page-header";
import {SearchForm} from "@/features/search/search-form";
import {formatDate, formatMonth} from "@/lib/utils/date-format";

import type {SiteSearchResult} from "@/lib/data/search";

type SearchPageProps = {
    query: string;
    results: SiteSearchResult[];
};

export function SearchPage({query, results}: SearchPageProps) {
    const hasQuery = query.length > 0;

    return (
        <div className="site-container flex flex-1 flex-col gap-10 py-14 md:py-20">
            <PageHeader
                title="Search"
            />

            <SearchForm initialQuery={query} key={query}/>

            <section aria-live="polite">
                {!hasQuery ? (
                    <EmptyState
                        message="키워드를 입력해 주세요."
                        title="무엇을 찾고 있나요?"
                    />
                ) : results.length > 0 ? (
                    <div className="space-y-5">
                        <p className="text-sm helper">
                            <span className="text-[var(--cds-text-primary)]">{query}</span>
                            {" "}검색 결과 {results.length}개
                        </p>
                        <div
                            className="divide-y divide-[var(--cds-border-subtle)] border-y border-[var(--cds-border-subtle)]">
                            {results.map((result) => (
                                <SearchResultItem key={result.id} result={result}/>
                            ))}
                        </div>
                    </div>
                ) : (
                    <EmptyState
                        message={`공개된 Posts, Works, Profile에서 "${query}" 검색 결과를 찾지 못했습니다.`}
                        title="검색 결과가 없습니다."
                    />
                )}
            </section>
        </div>
    );
}

function SearchResultItem({result}: { result: SiteSearchResult }) {
    const meta = getResultMeta(result);

    return (
        <article className="grid gap-4 py-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-start">
            <div className="min-w-0 space-y-3">
                <p className="eyebrow">{result.label}</p>
                <h2 className="text-xl font-semibold leading-snug text-[var(--cds-text-primary)]">
                    <IntentPrefetchLink className="hover:underline" href={result.href}>
                        {result.title}
                    </IntentPrefetchLink>
                </h2>
                <p className="max-w-3xl text-sm leading-6 muted">{result.description}</p>
                {result.tags.length > 0 ? (
                    <ul className="flex flex-wrap gap-2">
                        {result.tags.slice(0, 8).map((tag) => (
                            <li className="tag-link" key={tag}>
                                {tag}
                            </li>
                        ))}
                    </ul>
                ) : null}
            </div>
            <p className="text-sm helper md:text-right">{meta}</p>
        </article>
    );
}

function getResultMeta(result: SiteSearchResult): string {
    if (!result.date) {
        return result.type === "profile" ? "Profile" : "날짜 없음";
    }

    if (result.type === "post") {
        return formatDate(result.date);
    }

    return formatMonth(result.date);
}
