import type {Metadata} from "next";
import {notFound} from "next/navigation";

import {BlogTagPage} from "@/features/blog/blog-tag-page";
import {getBlogTagArchive, getBlogTagSlugs} from "@/lib/data/posts";

export const revalidate = 3_600;

type BlogTagRouteProps = {
    params: Promise<{
        slug: string;
    }>;
};

export async function generateStaticParams() {
    const slugs = await getBlogTagSlugs();

    return slugs.map((slug) => ({slug}));
}

export async function generateMetadata({
                                           params,
                                       }: BlogTagRouteProps): Promise<Metadata> {
    const {slug} = await params;
    const taggedPosts = await getBlogTagArchive(slug);

    if (!taggedPosts) {
        return {
            title: "Blog tag not found | Joonseo Jung",
        };
    }

    return {
        title: `${taggedPosts.tag.name} Posts | Joonseo Jung`,
        description: `${taggedPosts.tag.name} 태그로 분류된 정준서의 글 모음입니다.`,
    };
}

export default async function BlogTagRoute({params}: BlogTagRouteProps) {
    const {slug} = await params;
    const taggedPosts = await getBlogTagArchive(slug);

    if (!taggedPosts) {
        notFound();
    }

    return (
        <BlogTagPage
            posts={taggedPosts.posts}
            tag={taggedPosts.tag}
            tags={taggedPosts.tags}
        />
    );
}
