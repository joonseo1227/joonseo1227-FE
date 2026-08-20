import type {MDXComponents} from "mdx/types";
import type {ComponentPropsWithoutRef} from "react";

import {LazyLiveCodeBlock} from "@/components/ui/lazy-live-code-block";
import {MdxCode} from "@/components/ui/mdx-code";
import {MarkdownImage} from "@/components/ui/markdown-image";

type HeadingProps = ComponentPropsWithoutRef<"h1">;
type ImageProps = ComponentPropsWithoutRef<"img">;

export const mdxComponents = {
    h1: (props: HeadingProps) => <h2 {...props}/>,
    h2: (props: HeadingProps) => <h3 {...props}/>,
    h3: (props: HeadingProps) => <h4 {...props}/>,
    h4: (props: HeadingProps) => <h5 {...props}/>,
    h5: (props: HeadingProps) => <h6 {...props}/>,
    h6: (props: HeadingProps) => <h6 {...props}/>,
    code: MdxCode,
    img: (props: ImageProps) => <MarkdownImage {...props}/>,
    LiveCodeBlock: LazyLiveCodeBlock,
} satisfies MDXComponents;
