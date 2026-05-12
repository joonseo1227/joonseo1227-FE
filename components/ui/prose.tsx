import ReactMarkdown, {type Components} from "react-markdown";
import remarkGfm from "remark-gfm";

import {MarkdownImage} from "@/components/ui/markdown-image";

type ProseProps = {
    children: React.ReactNode;
    className?: string;
};

type MarkdownProseProps = {
    className?: string;
    content: string;
};

const markdownComponents = {
    h1({node, ...props}) {
        void node;

        return <h2 {...props}/>;
    },
    h2({node, ...props}) {
        void node;

        return <h3 {...props}/>;
    },
    h3({node, ...props}) {
        void node;

        return <h4 {...props}/>;
    },
    h4({node, ...props}) {
        void node;

        return <h5 {...props}/>;
    },
    h5({node, ...props}) {
        void node;

        return <h6 {...props}/>;
    },
    h6({node, ...props}) {
        void node;

        return <h6 {...props}/>;
    },
    img({node, ...props}) {
        void node;

        return <MarkdownImage {...props}/>;
    },
} satisfies Components;

export function Prose({children, className}: ProseProps) {
    return <div className={className ? `prose-system ${className}` : "prose-system"}>{children}</div>;
}

export function MarkdownProse({className, content}: MarkdownProseProps) {
    return (
        <div className={className ? `prose-system ${className}` : "prose-system"}>
            <ReactMarkdown components={markdownComponents} remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
        </div>
    );
}
