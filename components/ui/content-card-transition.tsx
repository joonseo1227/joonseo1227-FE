import {ViewTransition} from "react";

type ContentCardTransitionProps = {
    children: React.ReactNode;
    name: string;
};

export function ContentCardTransition({
                                          children,
                                          name,
                                      }: ContentCardTransitionProps) {
    return (
        <ViewTransition
            default="none"
            enter={{"tag-filter": "content-filter-card-enter", default: "none"}}
            exit={{"tag-filter": "content-filter-card-exit", default: "none"}}
            name={name}
            share={{"tag-filter": "content-filter-card-share", default: "none"}}
        >
            {children}
        </ViewTransition>
    );
}
