"use client";

import {Close, Menu} from "@carbon/icons-react";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {useId, useState} from "react";

import {SiteSearch} from "./site-search";
import {ThemeToggle} from "./theme-toggle";
import {usePresenceTransition} from "./use-presence-transition";

const navItems = [
    {href: "/profile", label: "Profile"},
    {href: "/blog", label: "Blog"},
    {href: "/works", label: "Works"},
] as const;

export function SiteHeader() {
    const pathname = usePathname();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuPresence = usePresenceTransition(isMenuOpen, {durationMs: 180});
    const menuId = useId();

    return (
        <header className="site-shell">
            <div className="site-shell-bar">
                <button
                    aria-controls={menuId}
                    aria-expanded={isMenuOpen}
                    aria-label={isMenuOpen ? "Close navigation" : "Open navigation"}
                    className="site-shell-menu-button"
                    onClick={() => setIsMenuOpen((current) => !current)}
                    type="button"
                >
                    {isMenuOpen ? (
                        <Close aria-hidden="true" size={16}/>
                    ) : (
                        <Menu aria-hidden="true" size={16}/>
                    )}
                </button>
                <Link
                    className="site-shell-name"
                    href="/"
                    onClick={() => setIsMenuOpen(false)}
                >
                    Joonseo Jung
                </Link>
                <nav aria-label="Primary" className="site-shell-nav">
                    {navItems.map((item) => (
                        <Link
                            aria-current={isActivePath(pathname, item.href) ? "page" : undefined}
                            className="site-shell-nav-link"
                            href={item.href}
                            key={item.href}
                        >
                            {item.label}
                        </Link>
                    ))}
                </nav>
                <div className="site-shell-spacer"/>
                <div className="site-shell-actions">
                    <SiteSearch onOpen={() => setIsMenuOpen(false)}/>
                    <ThemeToggle/>
                </div>
            </div>
            <nav
                aria-hidden={!isMenuOpen}
                aria-label="Primary"
                className="site-shell-mobile-nav"
                data-motion-state={menuPresence.phase}
                id={menuId}
                inert={!isMenuOpen}
            >
                <div className="site-shell-mobile-nav-panel">
                    {navItems.map((item) => (
                        <Link
                            aria-current={isActivePath(pathname, item.href) ? "page" : undefined}
                            className="site-shell-mobile-link"
                            href={item.href}
                            key={item.href}
                            onClick={() => setIsMenuOpen(false)}
                        >
                            {item.label}
                        </Link>
                    ))}
                </div>
            </nav>
        </header>
    );
}

function isActivePath(pathname: string, href: string): boolean {
    return pathname === href || pathname.startsWith(`${href}/`);
}
