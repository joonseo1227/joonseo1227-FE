import {getPublicSupabaseClient} from "@/lib/supabase/public";

const IMAGE_BUCKET = "images";

export function getImageUrl(path: string | null): string | null {
    if (!path) {
        return null;
    }

    const normalizedPath = path.trim().replace(/^\/+/, "");

    if (!normalizedPath) {
        return null;
    }

    const supabase = getPublicSupabaseClient();

    return supabase.storage.from(IMAGE_BUCKET).getPublicUrl(normalizedPath).data
        .publicUrl;
}
