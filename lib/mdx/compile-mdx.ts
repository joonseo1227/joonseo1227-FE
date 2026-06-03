import {evaluate, type EvaluateOptions} from "@mdx-js/mdx";
import type {MDXContent} from "mdx/types";
import * as runtime from "react/jsx-runtime";
import remarkGfm from "remark-gfm";

import {remarkMdxContentBlocks} from "@/lib/mdx/remark-mdx-content.mjs";

export async function compileMdx(content: string): Promise<MDXContent> {
    const mdxModule = await evaluate(content, {
        ...runtime,
        remarkPlugins: [
            remarkGfm,
            remarkMdxContentBlocks,
        ],
    } satisfies EvaluateOptions);

    return mdxModule.default;
}
