import type {Metadata} from "next";
import {notFound} from "next/navigation";

import {WorkDetailView} from "@/features/works/work-detail";
import {getWorkBySlug} from "@/lib/data/works";

type WorkPageProps = {
    params: Promise<{
        slug: string;
    }>;
};

export async function generateMetadata({
                                           params,
                                       }: WorkPageProps): Promise<Metadata> {
    const {slug} = await params;
    const work = await getWorkBySlug(slug);

    if (!work) {
        return {
            title: "Work not found | Joonseo Jung",
        };
    }

    return {
        title: `${work.title} | Joonseo Jung`,
        description: work.summary,
        openGraph: {
            description: work.summary,
            images: work.coverImageUrl ? [work.coverImageUrl] : undefined,
            title: work.title,
        },
    };
}

export default async function WorkPage({params}: WorkPageProps) {
    const {slug} = await params;
    const work = await getWorkBySlug(slug);

    if (!work) {
        notFound();
    }

    return <WorkDetailView work={work}/>;
}
