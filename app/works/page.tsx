import type {Metadata} from "next";

import {WorksArchive} from "@/features/works/works-archive";
import {getWorksArchive} from "@/lib/data/works";

export const revalidate = 3_600;

export const metadata: Metadata = {
    title: "Works | Joonseo Jung",
    description:
        "정준서가 구현한 웹, 모바일, 모빌리티 소프트웨어 작업과 케이스 스터디 아카이브입니다.",
};

export default async function WorksPage() {
    const {tags, works} = await getWorksArchive();

    return <WorksArchive tags={tags} works={works}/>;
}
