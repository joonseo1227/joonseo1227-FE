import {createClient} from "@supabase/supabase-js";

import type {Database} from "@/lib/supabase/database.types";
import {getSupabaseEnv} from "@/lib/supabase/env";

let publicClient: ReturnType<typeof createClient<Database>> | undefined;

export function getPublicSupabaseClient() {
    if (publicClient) {
        return publicClient;
    }

    const {publishableKey, url} = getSupabaseEnv();

    publicClient = createClient<Database>(url, publishableKey, {
        auth: {
            autoRefreshToken: false,
            detectSessionInUrl: false,
            persistSession: false,
        },
    });

    return publicClient;
}
