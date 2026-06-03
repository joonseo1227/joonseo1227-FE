import {assertLiveCodeLanguage, parseLiveCodeMeta} from "./live-code-meta.mjs";

const FORBIDDEN_NODE_TYPES = new Set([
    "mdxjsEsm",
    "mdxFlowExpression",
    "mdxTextExpression",
]);

export function remarkMdxContentBlocks() {
    return (tree, file) => {
        walk(tree, null, null, (node, parent, index) => {
            if (FORBIDDEN_NODE_TYPES.has(node.type)) {
                file.fail(getForbiddenNodeMessage(node.type), node);
            }

            if (node.type !== "code" || !parent || index === null) {
                return;
            }

            const liveMeta = parseLiveCodeMeta(node.meta);

            if (!liveMeta) {
                return;
            }

            const language = node.lang ?? "";
            assertLiveCodeLanguage(language);

            parent.children[index] = {
                type: "mdxJsxFlowElement",
                name: "LiveCodeBlock",
                attributes: [
                    {
                        type: "mdxJsxAttribute",
                        name: "code",
                        value: node.value,
                    },
                    {
                        type: "mdxJsxAttribute",
                        name: "language",
                        value: language,
                    },
                    {
                        type: "mdxJsxAttribute",
                        name: "deps",
                        value: JSON.stringify(liveMeta.deps),
                    },
                    {
                        type: "mdxJsxAttribute",
                        name: "view",
                        value: liveMeta.view,
                    },
                    ...(liveMeta.height
                        ? [{
                            type: "mdxJsxAttribute",
                            name: "height",
                            value: liveMeta.height,
                        }]
                        : []),
                ],
                children: [],
            };
        });
    };
}

function walk(node, parent, index, visitor) {
    visitor(node, parent, index);

    if (!Array.isArray(node.children)) {
        return;
    }

    for (let childIndex = 0; childIndex < node.children.length; childIndex += 1) {
        walk(node.children[childIndex], node, childIndex, visitor);
    }
}

function getForbiddenNodeMessage(type) {
    switch (type) {
        case "mdxjsEsm":
            return "DB-authored MDX cannot include import or export statements.";
        case "mdxFlowExpression":
        case "mdxTextExpression":
            return "DB-authored MDX cannot include raw `{}` expressions; write literal braces as text or move executable code into a live code block.";
        default:
            return `Unsupported MDX node: ${type}`;
    }
}
