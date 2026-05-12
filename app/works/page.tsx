import type {Metadata} from "next";

import {WorksArchive} from "@/features/works/works-archive";
import {getWorkTags} from "@/lib/data/tags";
import {getPublishedWorks} from "@/lib/data/works";

export const metadata: Metadata = {
    title: "Works | Joonseo Jung",
    description:
        "정준서가 구현한 웹, 모바일, 모빌리티 소프트웨어 작업과 케이스 스터디 아카이브입니다.",
};

export default async function WorksPage() {
    const [works, tags] = await Promise.all([getPublishedWorks(), getWorkTags()]);

    return <WorksArchive tags={tags} works={works}/>;
}
