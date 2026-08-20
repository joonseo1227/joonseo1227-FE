import {profileContent} from "@/content/profile";
import {mapTagRelations, type TagRelationRow} from "@/lib/data/relations";
import {getPublicSupabaseClient} from "@/lib/supabase/public";
import {unstable_cache} from "next/cache";

import type {Database} from "@/lib/supabase/database.types";

type PostRow = Pick<
    Database["public"]["Tables"]["posts"]["Row"],
    "content" | "excerpt" | "id" | "published_at" | "slug" | "title"
>;

type WorkRow = Pick<
    Database["public"]["Tables"]["works"]["Row"],
    "ended_at" | "id" | "role" | "slug" | "started_at" | "summary" | "title"
>;

type SearchableWork = WorkRow & {
    sectionBody: string;
    tags: string[];
};

type SearchablePostRow = PostRow & {
    post_tags: TagRelationRow[];
};

type SearchableWorkRow = WorkRow & {
    work_sections: {body: string; title: string | null}[];
    work_tags: TagRelationRow[];
};

export type SiteSearchResultType = "post" | "profile" | "work";

export type SiteSearchResult = {
    date: string | null;
    description: string;
    href: string;
    id: string;
    label: string;
    tags: string[];
    title: string;
    type: SiteSearchResultType;
};

type RankedSearchResult = SiteSearchResult & {
    score: number;
};

const maxSearchQueryLength = 120;
const maxSearchResults = 24;

export function normalizeSearchQuery(value: string): string {
    return value
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, maxSearchQueryLength)
        .trim();
}

export async function searchSite(query: string): Promise<SiteSearchResult[]> {
    const normalizedQuery = normalizeSearchQuery(query);

    if (normalizedQuery.length === 0) {
        return [];
    }

    const searchTerms = getSearchTerms(normalizedQuery);
    const [posts, works] = await Promise.all([
        getSearchablePosts(),
        getSearchableWorks(),
    ]);
    const results = [
        ...mapPostResults(posts, normalizedQuery, searchTerms),
        ...mapWorkResults(works, normalizedQuery, searchTerms),
        mapProfileResult(normalizedQuery, searchTerms),
    ].filter((result): result is RankedSearchResult => result !== null);

    return results
        .toSorted((first, second) => {
            if (first.score !== second.score) {
                return second.score - first.score;
            }

            return getTypeSortValue(first.type) - getTypeSortValue(second.type);
        })
        .slice(0, maxSearchResults)
        .map(toSiteSearchResult);
}

const getSearchablePosts = unstable_cache(async function getSearchablePosts(): Promise<
    (PostRow & { published_at: string; tags: string[] })[]
> {
    const supabase = getPublicSupabaseClient();

    const {data: posts, error} = await supabase
        .from("posts")
        .select(`
            id,
            slug,
            title,
            excerpt,
            content,
            published_at,
            post_tags(tags(name, slug))
        `)
        .eq("status", "published")
        .not("published_at", "is", null)
        .order("published_at", {ascending: false});

    if (error) {
        throw new Error(`Failed to fetch searchable posts: ${error.message}`);
    }

    const publishedPosts = (posts as SearchablePostRow[]).filter(
        (post): post is SearchablePostRow & { published_at: string } =>
            post.published_at !== null,
    );

    return publishedPosts.map((post) => ({
        ...post,
        tags: mapTagRelations(post.post_tags).map((tag) => tag.name),
    }));
}, ["searchable-posts-v1"], {
    revalidate: 3_600,
});

const getSearchableWorks = unstable_cache(async function getSearchableWorks(): Promise<SearchableWork[]> {
    const supabase = getPublicSupabaseClient();

    const {data: works, error} = await supabase
        .from("works")
        .select(`
            id,
            slug,
            title,
            summary,
            role,
            started_at,
            ended_at,
            work_tags(tags(name, slug)),
            work_sections(body, title)
        `)
        .eq("status", "published")
        .order("started_at", {ascending: false, nullsFirst: false})
        .order("created_at", {ascending: false});

    if (error) {
        throw new Error(`Failed to fetch searchable works: ${error.message}`);
    }

    return (works as SearchableWorkRow[]).map((work) => ({
        ...work,
        sectionBody: work.work_sections
            .flatMap((section) => [section.title, section.body])
            .filter((value): value is string => Boolean(value))
            .join("\n\n"),
        tags: mapTagRelations(work.work_tags).map((tag) => tag.name),
    }));
}, ["searchable-works-v1"], {
    revalidate: 3_600,
});

function mapPostResults(
    posts: (PostRow & { published_at: string; tags: string[] })[],
    query: string,
    terms: string[],
): RankedSearchResult[] {
    return posts
        .map((post): RankedSearchResult | null => {
            const score = scoreSearchTarget(
                {
                    body: post.content,
                    description: post.excerpt,
                    tags: post.tags,
                    title: post.title,
                },
                query,
                terms,
            );

            if (score === 0) {
                return null;
            }

            return {
                date: post.published_at,
                description: post.excerpt,
                href: `/blog/${post.slug}`,
                id: `post:${post.id}`,
                label: "Blog",
                score,
                tags: post.tags,
                title: post.title,
                type: "post" as const,
            };
        })
        .filter(isDefined);
}

function mapWorkResults(
    works: SearchableWork[],
    query: string,
    terms: string[],
): RankedSearchResult[] {
    return works
        .map((work): RankedSearchResult | null => {
            const score = scoreSearchTarget(
                {
                    body: work.sectionBody,
                    description: [work.summary, work.role].filter(Boolean).join(" "),
                    tags: work.tags,
                    title: work.title,
                },
                query,
                terms,
            );

            if (score === 0) {
                return null;
            }

            return {
                date: work.started_at ?? work.ended_at,
                description: work.summary,
                href: `/works/${work.slug}`,
                id: `work:${work.id}`,
                label: "Works",
                score,
                tags: work.tags,
                title: work.title,
                type: "work" as const,
            };
        })
        .filter(isDefined);
}

function mapProfileResult(
    query: string,
    terms: string[],
): RankedSearchResult | null {
    const profileTags = [
        ...new Set(profileContent.skillGroups.flatMap((group) => group.items)),
    ];
    const profileSummary = getProfileSummaryText();
    const score = scoreSearchTarget(
        {
            body: getProfileSearchBody(),
            description: profileSummary,
            tags: profileTags,
            title: profileContent.header.title,
        },
        query,
        terms,
    );

    if (score === 0) {
        return null;
    }

    return {
        date: null,
        description: profileSummary,
        href: "/profile",
        id: "profile",
        label: "Profile",
        score,
        tags: profileTags.slice(0, 8),
        title: profileContent.header.title,
        type: "profile",
    };
}

function scoreSearchTarget(
    target: {
        body: string;
        description: string;
        tags: string[];
        title: string;
    },
    query: string,
    terms: string[],
): number {
    const normalizedQuery = normalizeForSearch(query);
    const normalizedTitle = normalizeForSearch(target.title);
    const normalizedDescription = normalizeForSearch(target.description);
    const normalizedTags = normalizeForSearch(target.tags.join(" "));
    const normalizedBody = normalizeForSearch(target.body);
    const combined = [
        normalizedTitle,
        normalizedDescription,
        normalizedTags,
        normalizedBody,
    ].join(" ");

    if (!terms.every((term) => combined.includes(term))) {
        return 0;
    }

    let score = 1;

    if (normalizedTitle.includes(normalizedQuery)) {
        score += 24;
    }

    if (normalizedDescription.includes(normalizedQuery)) {
        score += 12;
    }

    if (normalizedTags.includes(normalizedQuery)) {
        score += 10;
    }

    if (normalizedBody.includes(normalizedQuery)) {
        score += 4;
    }

    for (const term of terms) {
        if (normalizedTitle.includes(term)) {
            score += 6;
        }

        if (normalizedDescription.includes(term)) {
            score += 3;
        }

        if (normalizedTags.includes(term)) {
            score += 2;
        }
    }

    return score;
}

function getProfileSearchBody(): string {
    const {
        activities,
        certifications,
        education,
        experience,
        header,
        overview,
        skillGroups,
    } = profileContent;

    return [
        header.title,
        ...overview.summary,
        ...experience.flatMap((entry) => [
            entry.role,
            entry.organization,
            entry.location,
            entry.period,
            ...entry.highlights,
            ...entry.tags,
        ]),
        ...activities.flatMap((entry) => [
            entry.role,
            entry.organization,
            entry.location,
            entry.period,
            ...entry.highlights,
            ...entry.tags,
        ]),
        ...education.flatMap((entry) => [
            entry.title,
            entry.institution,
            entry.period,
            ...entry.details,
        ]),
        ...skillGroups.flatMap((group) => [group.title, ...group.items]),
        ...certifications.flatMap((certification) => [
            certification.name,
            certification.issuer,
            certification.issued,
        ]),
    ].join(" ");
}

function getProfileSummaryText(): string {
    return profileContent.overview.summary.join(" ");
}

function getSearchTerms(query: string): string[] {
    return normalizeForSearch(query).split(" ").filter(Boolean);
}

function toSiteSearchResult(result: RankedSearchResult): SiteSearchResult {
    return {
        date: result.date,
        description: result.description,
        href: result.href,
        id: result.id,
        label: result.label,
        tags: result.tags,
        title: result.title,
        type: result.type,
    };
}

function isDefined<T>(value: T | null): value is T {
    return value !== null;
}

function normalizeForSearch(value: string): string {
    return value
        .toLocaleLowerCase()
        .replace(/[`*_#[\](){}<>.,:;!?/\\|-]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

function getTypeSortValue(type: SiteSearchResultType): number {
    if (type === "post") {
        return 0;
    }

    if (type === "work") {
        return 1;
    }

    return 2;
}
