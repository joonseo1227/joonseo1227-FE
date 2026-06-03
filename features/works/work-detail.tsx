import {ContentCover} from "@/components/ui/content-cover";
import {ParentRouteLink} from "@/components/ui/parent-route-link";
import {MdxProse} from "@/components/ui/prose";
import {TagGroup} from "@/components/ui/tag-group";
import {Launch} from "@carbon/icons-react";

import {WorkGallery} from "@/features/works/work-gallery";
import type {WorkDetail} from "@/lib/data/works";
import {formatMonth} from "@/lib/utils/date-format";

type WorkDetailViewProps = {
    work: WorkDetail;
};

export async function WorkDetailView({work}: WorkDetailViewProps) {
    return (
        <div className="flex-1 py-14 md:py-20">
            <div className="site-container space-y-8 md:space-y-10">
                <ParentRouteLink href="/works" label="Works"/>
                <article className="grid gap-8 md:gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
                    <ContentCover
                        className="lg:hidden"
                        imageUrl={work.coverImageUrl}
                        priority
                        sizes="100vw"
                        title={work.title}
                    />
                    <header className="space-y-5 md:space-y-6 lg:col-start-1 lg:row-start-1">
                        <h1 className="max-w-4xl text-4xl font-semibold leading-[1.08] text-[var(--cds-text-primary)] sm:text-6xl">
                            {work.title}
                        </h1>
                        <p className="max-w-3xl text-base leading-7 muted md:text-lg md:leading-8">
                            {work.summary}
                        </p>
                        <TagGroup
                            getHref={(tag) => `/works/tags/${tag.slug}`}
                            tags={work.tags}
                        />
                    </header>

                    <WorkContextRail work={work}/>

                    <div className="space-y-8 md:space-y-10 lg:col-start-1 lg:row-start-2">
                        <WorkBody work={work}/>
                    </div>
                </article>
            </div>
        </div>
    );
}

function WorkContextRail({work}: { work: WorkDetail }) {
    return (
        <aside
            aria-label="Work context"
            className="sticky-rail space-y-5 md:space-y-6 lg:col-start-2 lg:row-span-2 lg:row-start-1"
        >
            <ContentCover
                className="hidden lg:block"
                imageUrl={work.coverImageUrl}
                priority
                title={work.title}
            />
            <WorkFacts work={work}/>
        </aside>
    );
}

async function WorkBody({work}: { work: WorkDetail }) {
    return (
        <>
            {work.sections.length > 0 ? (
                work.sections.map((section) => (
                    <CaseStudySection
                        key={section.displayOrder}
                        title={section.title}
                    >
                        <MdxProse className="work-detail-prose" content={section.body}/>
                    </CaseStudySection>
                ))
            ) : work.galleryImages.length === 0 ? (
                <CaseStudySection>
                    <p className="text-base leading-7 muted">
                        상세 본문을 준비 중입니다.
                    </p>
                </CaseStudySection>
            ) : null}

            {work.galleryImages.length > 0 ? (
                <CaseStudySection title="갤러리">
                    <WorkGallery images={work.galleryImages}/>
                </CaseStudySection>
            ) : null}
        </>
    );
}

function WorkFacts({work}: { work: WorkDetail }) {
    return (
        <section aria-label="작업 정보" className="space-y-3 md:space-y-4">
            <dl className="space-y-3">
                <div
                    className="grid grid-cols-[3rem_minmax(0,1fr)] gap-x-3 gap-y-1 text-sm sm:grid-cols-[140px_minmax(0,1fr)]">
                    <dt className="font-medium helper">기간</dt>
                    <dd className="leading-6 text-[var(--cds-text-primary)]">
                        {formatPeriod(work)}
                    </dd>
                </div>
                {work.role ? (
                    <div
                        className="grid grid-cols-[3rem_minmax(0,1fr)] gap-x-3 gap-y-1 text-sm sm:grid-cols-[140px_minmax(0,1fr)]">
                        <dt className="font-medium helper">역할</dt>
                        <dd className="min-w-0 break-words leading-6 text-[var(--cds-text-primary)]">
                            {work.role}
                        </dd>
                    </div>
                ) : null}
                {work.links.length > 0 ? (
                    <div
                        className="grid grid-cols-[3rem_minmax(0,1fr)] gap-x-3 gap-y-1 text-sm sm:grid-cols-[140px_minmax(0,1fr)]">
                        <dt className="font-medium helper">링크</dt>
                        <dd className="min-w-0">
                            <ul className="space-y-2">
                                {work.links.map((link) => (
                                    <li key={`${link.displayOrder}-${link.url}`}>
                                        <a
                                            className="text-link inline-flex max-w-full items-center gap-2 transition-colors duration-[var(--motion-duration-fast)] active:underline focus-visible:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--cds-focus)]"
                                            href={link.url}
                                            rel="noopener noreferrer"
                                            target="_blank"
                                        >
                                            <span className="min-w-0 break-words">{link.label}</span>
                                            <Launch aria-hidden="true" className="shrink-0" size={14}/>
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </dd>
                    </div>
                ) : null}
            </dl>
        </section>
    );
}

function CaseStudySection({
                              children,
                              title,
                          }: {
    children: React.ReactNode;
    title?: string | null;
}) {
    return (
        <section className="border-t border-[var(--cds-border-subtle)] pt-6 md:pt-8">
            {title ? (
                <h2 className="mb-4 text-lg font-semibold text-[var(--cds-text-primary)] md:mb-5 md:text-xl">
                    {title}
                </h2>
            ) : null}
            {children}
        </section>
    );
}

function formatPeriod(work: WorkDetail): string {
    const {endedAt, startedAt} = work;

    if (!startedAt && !endedAt) {
        return "날짜 없음";
    }

    if (startedAt && endedAt) {
        return `${formatMonth(startedAt)} - ${formatMonth(endedAt)}`;
    }

    if (startedAt) {
        return `${formatMonth(startedAt)} - 현재`;
    }

    if (endedAt) {
        return `${formatMonth(endedAt)}까지`;
    }

    return "날짜 없음";
}
