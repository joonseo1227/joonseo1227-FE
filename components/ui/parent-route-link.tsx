import {ArrowLeft} from "@carbon/icons-react";
import Link from "next/link";

type ParentRouteLinkProps = {
    href: string;
    label: string;
};

export function ParentRouteLink({href, label}: ParentRouteLinkProps) {
    return (
        <nav aria-label="Parent page" className="text-sm">
            <Link className="inline-flex items-center gap-2 text-link" href={href}>
                <ArrowLeft aria-hidden="true" className="shrink-0" size={16}/>
                <span>{label}</span>
            </Link>
        </nav>
    );
}
