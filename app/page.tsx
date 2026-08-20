import {HomePage} from "@/features/home/home-page";
import {getHomeFeaturedWorks} from "@/lib/data/home";
import {getRecentPosts} from "@/lib/data/posts";

export const revalidate = 3_600;

export default async function Home() {
    const [featuredWorks, recentPosts] = await Promise.all([
        getHomeFeaturedWorks(),
        getRecentPosts(),
    ]);

    return (
        <HomePage
            featuredWorks={featuredWorks}
            recentPosts={recentPosts}
        />
    );
}
