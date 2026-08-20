import type {Metadata} from "next";
import {notFound} from "next/navigation";

import {PostDetailView} from "@/features/blog/post-detail";
import {getPostBySlug, getPublishedPostSlugs} from "@/lib/data/posts";

export const revalidate = 3_600;

type BlogPostPageProps = {
    params: Promise<{
        slug: string;
    }>;
};

export async function generateStaticParams() {
    const slugs = await getPublishedPostSlugs();

    return slugs.map((slug) => ({slug}));
}

export async function generateMetadata({
                                           params,
                                       }: BlogPostPageProps): Promise<Metadata> {
    const {slug} = await params;
    const post = await getPostBySlug(slug);

    if (!post) {
        return {
            title: "Post not found | Joonseo Jung",
        };
    }

    return {
        title: `${post.title} | Joonseo Jung`,
        description: post.excerpt,
        openGraph: {
            description: post.excerpt,
            images: post.coverImageUrl ? [post.coverImageUrl] : undefined,
            title: post.title,
            type: "article",
        },
    };
}

export default async function BlogPostPage({params}: BlogPostPageProps) {
    const {slug} = await params;
    const post = await getPostBySlug(slug);

    if (!post) {
        notFound();
    }

    return <PostDetailView post={post}/>;
}
