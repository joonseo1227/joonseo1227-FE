import Link from "next/link";

import type {TagItem} from "@/lib/data/tags";

type TagLinkProps = {
    active?: boolean;
    href: string;
    tag: TagItem;
};

export function TagLink({active = false, href, tag}: TagLinkProps) {
    return (
        <Link
            aria-label={active ? `${tag.name} 태그 선택됨` : undefined}
            className="tag-link"
            data-active={active ? "true" : undefined}
            href={href}
            transitionTypes={["tag-filter"]}
        >
            {tag.name}
        </Link>
    );
}
