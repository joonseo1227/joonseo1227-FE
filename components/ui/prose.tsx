import {compileMdx} from "@/lib/mdx/compile-mdx";
import {mdxComponents} from "@/lib/mdx/mdx-components";

type ProseProps = {
    children: React.ReactNode;
    className?: string;
};

type MdxProseProps = {
    className?: string;
    content: string;
};

export function Prose({children, className}: ProseProps) {
    return <div className={className ? `prose-system ${className}` : "prose-system"}>{children}</div>;
}

export async function MdxProse({className, content}: MdxProseProps) {
    const Content = await compileMdx(content);

    return (
        <Prose className={className}>
            <Content components={mdxComponents}/>
        </Prose>
    );
}
