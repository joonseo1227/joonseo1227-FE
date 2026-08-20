import type {Metadata} from "next";
import {GoogleAnalytics} from "@next/third-parties/google";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

import {SiteHeader} from "@/components/ui/site-header";
import {ThemeInitScript} from "@/components/ui/theme-init-script";

const mainContentId = "content";

export const metadata: Metadata = {
    title: "Joonseo Jung",
    description:
        "인터페이스 구현, 모빌리티 소프트웨어, 현장 시스템 경험을 기록하는 정준서의 개인 웹사이트입니다.",
};

export default function RootLayout({
                                       children,
                                   }: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html data-theme="light" lang="ko" suppressHydrationWarning>
        <body className="flex min-h-screen flex-col">
        <ThemeInitScript/>
        <a className="skip-link" href={`#${mainContentId}`}>
            본문으로 이동
        </a>
        <SiteHeader/>
        <main className="flex flex-1 flex-col" id={mainContentId} tabIndex={-1}>
            {children}
        </main>
        <footer className="border-t border-(--cds-border-subtle)">
            <div className="site-container flex flex-col gap-4 py-8 md:flex-row md:items-center md:justify-between">
                <p className="text-sm muted">© 2026 Joonseo Jung</p>
                <div className="flex flex-wrap gap-4 text-sm">
                    <a className="text-link" href="mailto:joonseo.dev@gmail.com">
                        Email
                    </a>
                    <a className="text-link" href="https://github.com/joonseo1227">
                        GitHub
                    </a>
                    <a
                        className="text-link"
                        href="https://www.linkedin.com/in/joonseo1227"
                    >
                        LinkedIn
                    </a>
                </div>
            </div>
        </footer>
        {process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS ? (
            <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS}/>
        ) : null}
        </body>
        </html>
    );
}
