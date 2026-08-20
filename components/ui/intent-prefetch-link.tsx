"use client";

import Link from "next/link";
import type {ComponentProps} from "react";
import {useState} from "react";

type IntentPrefetchLinkProps = Omit<ComponentProps<typeof Link>, "prefetch">;

export function IntentPrefetchLink({
                                       onFocus,
                                       onMouseEnter,
                                       onTouchStart,
                                       ...props
                                   }: IntentPrefetchLinkProps) {
    const [hasIntent, setHasIntent] = useState(false);
    const enablePrefetch = () => setHasIntent(true);

    return (
        <Link
            {...props}
            onFocus={(event) => {
                enablePrefetch();
                onFocus?.(event);
            }}
            onMouseEnter={(event) => {
                enablePrefetch();
                onMouseEnter?.(event);
            }}
            onTouchStart={(event) => {
                enablePrefetch();
                onTouchStart?.(event);
            }}
            prefetch={hasIntent ? null : false}
        />
    );
}
