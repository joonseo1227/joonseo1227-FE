import type {Metadata} from "next";
import {notFound} from "next/navigation";

import {BlogTagPage} from "@/features/blog/blog-tag-page";
import {getPublishedPostsByTagSlug} from "@/lib/data/posts";
import {getBlogTags} from "@/lib/data/tags";

type BlogTagRouteProps = {
    params: Promise<{
        slug: string;
    }>;
};

export async function generateMetadata({
                                           params,
                                       }: BlogTagRouteProps): Promise<Metadata> {
    const {slug} = await params;
    const taggedPosts = await getPublishedPostsByTagSlug(slug);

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
    const [taggedPosts, tags] = await Promise.all([
        getPublishedPostsByTagSlug(slug),
        getBlogTags(),
    ]);

    if (!taggedPosts) {
        notFound();
    }

    return (
        <BlogTagPage
            posts={taggedPosts.posts}
            tag={taggedPosts.tag}
            tags={tags}
        />
    );
}
