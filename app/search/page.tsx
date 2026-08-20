import type {Metadata} from "next";

import {SearchPage} from "@/features/search/search-page";
import {normalizeSearchQuery, searchSite} from "@/lib/data/search";

export const dynamic = "force-dynamic";

type SearchRouteProps = {
    searchParams: Promise<{
        q?: string | string[];
    }>;
};

export async function generateMetadata({
                                           searchParams,
                                       }: SearchRouteProps): Promise<Metadata> {
    const params = await searchParams;
    const query = normalizeSearchQuery(
        Array.isArray(params.q) ? params.q[0] ?? "" : params.q ?? "",
    );

    return {
        title: query.length > 0
            ? `${query} 검색 결과 | Joonseo Jung`
            : "Search | Joonseo Jung",
        description:
            "정준서의 Profile, Blog, Works에서 공개된 내용을 검색합니다.",
    };
}

export default async function SearchRoute({searchParams}: SearchRouteProps) {
    const params = await searchParams;
    const query = normalizeSearchQuery(
        Array.isArray(params.q) ? params.q[0] ?? "" : params.q ?? "",
    );
    const results = await searchSite(query);

    return <SearchPage query={query} results={results}/>;
}
