import type {Metadata} from "next";

import {BlogArchive} from "@/features/blog/blog-archive";
import {getBlogArchive} from "@/lib/data/posts";

export const revalidate = 3_600;

export const metadata: Metadata = {
    title: "Blog | Joonseo Jung",
    description:
        "정준서가 개발, 인터페이스, 모빌리티 소프트웨어 경험을 기록하는 글 아카이브입니다.",
};

export default async function BlogPage() {
    const {posts, tags} = await getBlogArchive();

    return <BlogArchive posts={posts} tags={tags}/>;
}
