const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabasePublishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export function getSupabaseEnv() {
    if (!supabaseUrl) {
        throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL");
    }

    if (!supabasePublishableKey) {
        throw new Error("Missing NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
    }

    return {
        url: supabaseUrl,
        publishableKey: supabasePublishableKey,
    };
}
