import Link from "next/link";

import {cn} from "@/lib/utils/class-name";

type TextLinkProps = {
    children: React.ReactNode;
    className?: string;
    href: string;
};

export function TextLink({children, className, href}: TextLinkProps) {
    return (
        <Link className={cn("text-link", className)} href={href}>
            {children}
        </Link>
    );
}
