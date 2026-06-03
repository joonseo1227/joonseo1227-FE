import type {ComponentPropsWithoutRef, ReactNode} from "react";

type MdxCodeProps = ComponentPropsWithoutRef<"code">;

const TOKEN_PATTERNS = [
    {
        className: "code-token code-token--comment",
        regex: /\/\*[\s\S]*?\*\/|\/\/[^\n]*/y,
    },
    {
        className: "code-token code-token--string",
        regex: /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`/y,
    },
    {
        className: "code-token code-token--variable",
        regex: /var\(--[^)]+\)|--[A-Za-z0-9_-]+/y,
    },
    {
        className: "code-token code-token--keyword",
        regex: /\b(?:as|async|await|break|case|catch|class|const|continue|default|else|export|extends|false|finally|for|from|function|if|import|in|interface|let|new|null|return|switch|throw|true|try|type|undefined|var|while)\b/y,
    },
    {
        className: "code-token code-token--number",
        regex: /\b\d+(?:\.\d+)?(?:px|rem|em|vh|vw|ms|s|%)?\b/y,
    },
    {
        className: "code-token code-token--selector",
        regex: /[.#][A-Za-z_-][\w-]*/y,
    },
    {
        className: "code-token code-token--tag",
        regex: /<\/?[A-Z]?[A-Za-z][\w.-]*/y,
    },
    {
        className: "code-token code-token--property",
        regex: /[A-Za-z-]+(?=\s*:)/y,
    },
];

export function MdxCode({children, className, ...props}: MdxCodeProps) {
    const language = getLanguage(className);

    if (!language) {
        return <code className={className} {...props}>{children}</code>;
    }

    const code = getTextContent(children);

    return (
        <code className={["mdx-code", className].filter(Boolean).join(" ")} data-language={language} {...props}>
            {highlightCode(code)}
        </code>
    );
}

function getLanguage(className: string | undefined) {
    return className?.match(/(?:^|\s)language-([\w-]+)/)?.[1] ?? null;
}

function getTextContent(children: ReactNode): string {
    if (Array.isArray(children)) {
        return children.map(getTextContent).join("");
    }

    if (typeof children === "number" || typeof children === "string") {
        return String(children);
    }

    return "";
}

function highlightCode(code: string) {
    const nodes: ReactNode[] = [];
    let index = 0;

    while (index < code.length) {
        const match = matchToken(code, index);

        if (!match) {
            nodes.push(code[index]);
            index += 1;
            continue;
        }

        nodes.push(
            <span className={match.className} key={`${index}-${match.value}`}>
                {match.value}
            </span>,
        );
        index += match.value.length;
    }

    return nodes;
}

function matchToken(code: string, index: number) {
    for (const pattern of TOKEN_PATTERNS) {
        pattern.regex.lastIndex = index;
        const match = pattern.regex.exec(code);

        if (match?.index === index && match[0]) {
            return {
                className: pattern.className,
                value: match[0],
            };
        }
    }

    return null;
}
