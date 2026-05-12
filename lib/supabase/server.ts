import {createServerClient} from "@supabase/ssr";
import {cookies} from "next/headers";

import type {Database} from "@/lib/supabase/database.types";
import {getSupabaseEnv} from "@/lib/supabase/env";

export async function createServerSupabaseClient() {
    const {publishableKey, url} = getSupabaseEnv();
    const cookieStore = await cookies();

    return createServerClient<Database>(url, publishableKey, {
        cookies: {
            getAll() {
                return cookieStore.getAll();
            },
            setAll(cookiesToSet) {
                try {
                    cookiesToSet.forEach(({name, options, value}) => {
                        cookieStore.set(name, value, options);
                    });
                } catch {
                    // Server Components can read cookies but cannot write them.
                }
            },
        },
    });
}
