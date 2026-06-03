import {compile} from "@mdx-js/mdx";
import {createClient} from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";
import remarkGfm from "remark-gfm";

import {remarkMdxContentBlocks} from "../lib/mdx/remark-mdx-content.mjs";

const projectRoot = process.cwd();
loadEnvFile(path.join(projectRoot, ".env.local"));

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secretKey = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
const publicKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl) {
    fail("NEXT_PUBLIC_SUPABASE_URL is required.");
}

if (!secretKey) {
    fail("SUPABASE_SECRET_KEY or SUPABASE_SERVICE_ROLE_KEY is required so draft content can be validated.");
}

if (isPublicSupabaseKey(secretKey, publicKey)) {
    fail("validate:mdx requires a server-only Supabase secret/service-role key, not a publishable or anon key.");
}

const supabase = createClient(supabaseUrl, secretKey, {
    auth: {
        persistSession: false,
    },
});

const documents = await fetchDocuments();
const failures = [];

for (const document of documents) {
    try {
        await compile(document.content, {
            path: document.path,
            remarkPlugins: [
                remarkGfm,
                remarkMdxContentBlocks,
            ],
        });
    } catch (error) {
        failures.push(formatFailure(document, error));
    }
}

if (failures.length > 0) {
    console.error(`MDX validation failed for ${failures.length} document(s):`);
    console.error(failures.join("\n\n"));
    process.exit(1);
}

console.log(`Validated ${documents.length} MDX document(s).`);

async function fetchDocuments() {
    const [postsResult, sectionsResult] = await Promise.all([
        supabase
            .from("posts")
            .select("content, slug, status, title")
            .order("created_at", {ascending: true}),
        supabase
            .from("work_sections")
            .select("body, display_order, title, works!inner(slug, title)")
            .order("display_order", {ascending: true}),
    ]);

    if (postsResult.error) {
        fail(`Failed to fetch posts: ${postsResult.error.message}`);
    }

    if (sectionsResult.error) {
        fail(`Failed to fetch work sections: ${sectionsResult.error.message}`);
    }

    return [
        ...postsResult.data.map((post) => ({
            content: post.content,
            label: `post ${post.slug} (${post.status})`,
            path: `posts/${post.slug}.mdx`,
            title: post.title,
        })),
        ...sectionsResult.data.map((section) => ({
            content: section.body,
            label: `work ${section.works.slug} section ${section.display_order}${section.title ? ` (${section.title})` : ""}`,
            path: `works/${section.works.slug}/section-${section.display_order}.mdx`,
            title: section.works.title,
        })),
    ];
}

function formatFailure(document, error) {
    const message = error instanceof Error ? error.message : String(error);
    const location = getErrorLocation(error);

    return `${document.label}${location ? `\n${location}` : ""}\n${message}`;
}

function getErrorLocation(error) {
    const place = error?.place?.start ?? error?.position?.start;
    const line = place?.line ?? error?.line;
    const column = place?.column ?? error?.column;

    if (!line) {
        return null;
    }

    return `line ${line}${column ? `, column ${column}` : ""}`;
}

function loadEnvFile(filePath) {
    if (!fs.existsSync(filePath)) {
        return;
    }

    const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);

    for (const line of lines) {
        if (!line || line.trimStart().startsWith("#")) {
            continue;
        }

        const index = line.indexOf("=");

        if (index === -1) {
            continue;
        }

        const key = line.slice(0, index).trim();
        const value = line.slice(index + 1).trim();

        if (!process.env[key]) {
            process.env[key] = value;
        }
    }
}

function fail(message) {
    console.error(message);
    process.exit(1);
}

function isPublicSupabaseKey(secretKeyValue, publicKeyValue) {
    if (publicKeyValue && secretKeyValue === publicKeyValue) {
        return true;
    }

    if (secretKeyValue.startsWith("sb_publishable_")) {
        return true;
    }

    const jwtParts = secretKeyValue.split(".");

    if (jwtParts.length !== 3) {
        return false;
    }

    try {
        const payload = JSON.parse(Buffer.from(jwtParts[1], "base64url").toString("utf8"));

        return payload.role === "anon";
    } catch {
        return false;
    }
}
