import {ViewTransition} from "react";

type ContentListTransitionProps = {
    children: React.ReactNode;
    name: string;
};

export function ContentListTransition({
                                          children,
                                          name,
                                      }: ContentListTransitionProps) {
    return (
        <ViewTransition
            default="none"
            enter={{"tag-filter": "content-filter-list-enter", default: "none"}}
            exit={{"tag-filter": "content-filter-list-exit", default: "none"}}
            name={name}
            share={{"tag-filter": "content-filter-list-share", default: "none"}}
            update={{"tag-filter": "content-filter-list-update", default: "none"}}
        >
            {children}
        </ViewTransition>
    );
}
