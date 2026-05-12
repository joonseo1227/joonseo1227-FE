import type {Metadata} from "next";
import {notFound} from "next/navigation";

import {WorksTagPage} from "@/features/works/works-tag-page";
import {getWorkTags} from "@/lib/data/tags";
import {getPublishedWorksByTagSlug} from "@/lib/data/works";

type WorksTagRouteProps = {
    params: Promise<{
        slug: string;
    }>;
};

export async function generateMetadata({
                                           params,
                                       }: WorksTagRouteProps): Promise<Metadata> {
    const {slug} = await params;
    const taggedWorks = await getPublishedWorksByTagSlug(slug);

    if (!taggedWorks) {
        return {
            title: "Works tag not found | Joonseo Jung",
        };
    }

    return {
        title: `${taggedWorks.tag.name} Works | Joonseo Jung`,
        description: `${taggedWorks.tag.name} 태그로 분류된 정준서의 작업 모음입니다.`,
    };
}

export default async function WorksTagRoute({params}: WorksTagRouteProps) {
    const {slug} = await params;
    const [taggedWorks, tags] = await Promise.all([
        getPublishedWorksByTagSlug(slug),
        getWorkTags(),
    ]);

    if (!taggedWorks) {
        notFound();
    }

    return (
        <WorksTagPage
            tag={taggedWorks.tag}
            tags={tags}
            works={taggedWorks.works}
        />
    );
}
