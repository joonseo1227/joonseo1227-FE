import type {Metadata} from "next";
import {notFound} from "next/navigation";

import {WorksTagPage} from "@/features/works/works-tag-page";
import {getWorksTagArchive, getWorkTagSlugs} from "@/lib/data/works";

export const revalidate = 3_600;

type WorksTagRouteProps = {
    params: Promise<{
        slug: string;
    }>;
};

export async function generateStaticParams() {
    const slugs = await getWorkTagSlugs();

    return slugs.map((slug) => ({slug}));
}

export async function generateMetadata({
                                           params,
                                       }: WorksTagRouteProps): Promise<Metadata> {
    const {slug} = await params;
    const taggedWorks = await getWorksTagArchive(slug);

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
    const taggedWorks = await getWorksTagArchive(slug);

    if (!taggedWorks) {
        notFound();
    }

    return (
        <WorksTagPage
            tag={taggedWorks.tag}
            tags={taggedWorks.tags}
            works={taggedWorks.works}
        />
    );
}
