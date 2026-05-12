import {createClient} from "@supabase/supabase-js";

import {getSupabaseEnv} from "@/lib/supabase/env";

const IMAGE_BUCKET = "images";

export function getImageUrl(path: string | null): string | null {
    if (!path) {
        return null;
    }

    const normalizedPath = path.trim().replace(/^\/+/, "");

    if (!normalizedPath) {
        return null;
    }

    const {publishableKey, url} = getSupabaseEnv();
    const supabase = createClient(url, publishableKey);

    return supabase.storage.from(IMAGE_BUCKET).getPublicUrl(normalizedPath).data
        .publicUrl;
}
