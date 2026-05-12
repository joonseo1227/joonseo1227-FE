import {Launch} from "@carbon/icons-react";

import {PageHeader} from "@/components/ui/page-header";
import {profileContent} from "@/content/profile";

const profileSections = [
    {href: "#overview", label: "개요"},
    {href: "#experience", label: "경력"},
    {href: "#activities", label: "활동"},
    {href: "#education", label: "학력"},
    {href: "#skills", label: "기술"},
    {href: "#certifications", label: "자격증"},
];

type Activity = (typeof profileContent.activities)[number];
type Certification = (typeof profileContent.certifications)[number];
type Education = (typeof profileContent.education)[number];
type Experience = (typeof profileContent.experience)[number];

export function ProfilePage() {
    const {activities, certifications, education, experience, header, overview, skillGroups} =
        profileContent;

    return (
        <div
            className="site-container flex flex-1 flex-col gap-10 py-14 md:py-20"
            lang="ko"
        >
            <PageHeader
                /*
                 * TODO: 새 CV PDF 파일을 추가하면 다운로드 버튼과 아이콘 import를 다시 노출한다.
                 * action={
                 *     <a className="button-base button-primary" download href={profileContent.cv.href}>
                 *         CV PDF 다운로드
                 *         <Download aria-hidden="true" size={16}/>
                 *     </a>
                 * }
                 */
                title={header.title}
            />

            <div className="grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)]">
                <aside className="sticky-rail">
                    <nav
                        aria-label="Profile 섹션"
                        className="surface p-4 text-sm font-medium"
                    >
                        <ul className="space-y-2">
                            {profileSections.map((section) => (
                                <li key={section.href}>
                                    <a className="text-link" href={section.href}>
                                        {section.label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </aside>

                <div className="space-y-14 md:space-y-16">
                    <ProfileSection id="overview" title="개요">
                        <div className="space-y-6">
                            <div className="space-y-4 text-base leading-8 muted">
                                {overview.summary.map((paragraph) => (
                                    <p key={paragraph}>{paragraph}</p>
                                ))}
                            </div>
                        </div>
                    </ProfileSection>

                    <ProfileSection id="experience" title="경력">
                        <div className="space-y-8">
                            {experience.map((entry) => (
                                <ExperienceEntry entry={entry} key={entry.organization}/>
                            ))}
                        </div>
                    </ProfileSection>

                    <ProfileSection id="activities" title="활동">
                        <div className="space-y-8">
                            {activities.map((entry) => (
                                <ActivityEntry entry={entry} key={entry.organization}/>
                            ))}
                        </div>
                    </ProfileSection>

                    <ProfileSection id="education" title="학력">
                        <div className="space-y-8">
                            {education.map((entry) => (
                                <EducationEntry entry={entry} key={entry.institution}/>
                            ))}
                        </div>
                    </ProfileSection>

                    <ProfileSection id="skills" title="기술">
                        <div className="grid gap-4 md:grid-cols-2">
                            {skillGroups.map((group) => (
                                <section className="surface p-5" key={group.title}>
                                    <h3 className="font-semibold text-[var(--cds-text-primary)]">
                                        {group.title}
                                    </h3>
                                    <ul className="mt-4 space-y-2 text-sm muted">
                                        {group.items.map((item) => (
                                            <li key={item}>{item}</li>
                                        ))}
                                    </ul>
                                </section>
                            ))}
                        </div>
                    </ProfileSection>

                    <ProfileSection id="certifications" title="자격증">
                        <div
                            className="divide-y divide-[var(--cds-border-subtle)] border-y border-[var(--cds-border-subtle)]">
                            {certifications.map((certification) => (
                                <CertificationItem
                                    certification={certification}
                                    key={certification.name}
                                />
                            ))}
                        </div>
                    </ProfileSection>

                </div>
            </div>
        </div>
    );
}

function ProfileSection({
                            children,
                            id,
                            title,
                        }: {
    children: React.ReactNode;
    id: string;
    title: string;
}) {
    return (
        <section
            className="scroll-mt-24"
            id={id}
        >
            <h2 className="mb-5 text-2xl font-semibold text-[var(--cds-text-primary)]">
                {title}
            </h2>
            {children}
        </section>
    );
}

function ExperienceEntry({entry}: { entry: Experience }) {
    return (
        <article className="border-l-2 border-[var(--cds-border-strong)] pl-5">
            <p className="eyebrow">{entry.period}</p>
            <h3 className="mt-3 text-xl font-semibold text-[var(--cds-text-primary)]">
                {entry.role}
            </h3>
            <p className="mt-2 text-sm leading-6 muted">
                {entry.organization} · {entry.location}
            </p>
            <ul className="mt-4 space-y-2 text-sm leading-6 muted">
                {entry.highlights.map((highlight) => (
                    <li key={highlight}>{highlight}</li>
                ))}
            </ul>
            <TagList tags={entry.tags}/>
        </article>
    );
}

function ActivityEntry({entry}: { entry: Activity }) {
    return (
        <article className="border-l-2 border-[var(--cds-border-strong)] pl-5">
            <p className="eyebrow">{entry.period}</p>
            <h3 className="mt-3 text-xl font-semibold text-[var(--cds-text-primary)]">
                {entry.role}
            </h3>
            <p className="mt-2 text-sm leading-6 muted">
                {entry.organization} · {entry.location}
            </p>
            <ul className="mt-4 space-y-2 text-sm leading-6 muted">
                {entry.highlights.map((highlight) => (
                    <li key={highlight}>{highlight}</li>
                ))}
            </ul>
            <TagList tags={entry.tags}/>
        </article>
    );
}

function EducationEntry({entry}: { entry: Education }) {
    return (
        <article className="border-l-2 border-[var(--cds-border-strong)] pl-5">
            <p className="eyebrow">{entry.period}</p>
            <h3 className="mt-3 text-xl font-semibold text-[var(--cds-text-primary)]">
                {entry.institution}
            </h3>
            <p className="mt-2 text-sm leading-6 muted">{entry.title}</p>
            <ul className="mt-4 space-y-2 text-sm leading-6 muted">
                {entry.details.map((detail) => (
                    <li key={detail}>{detail}</li>
                ))}
            </ul>
        </article>
    );
}

function CertificationItem({
                               certification,
                           }: {
    certification: Certification;
}) {
    return (
        <article className="grid gap-2 py-5 text-sm md:grid-cols-[minmax(0,1fr)_minmax(180px,0.65fr)]">
            <div>
                <h3 className="font-semibold text-[var(--cds-text-primary)]">
                    {"href" in certification ? (
                        <a
                            className="inline-flex items-center gap-1 hover:underline"
                            href={certification.href}
                            rel="noreferrer"
                            target="_blank"
                        >
                            {certification.name}
                            <Launch aria-hidden="true" size={14}/>
                        </a>
                    ) : (
                        certification.name
                    )}
                </h3>
                <p className="mt-1 muted">{certification.issuer}</p>
            </div>
            <p className="helper md:text-right">{certification.issued}</p>
        </article>
    );
}

function TagList({tags}: { tags: readonly string[] }) {
    return (
        <ul className="mt-4 flex flex-wrap gap-2">
            {tags.map((tag) => (
                <li className="tag-link" key={tag}>
                    {tag}
                </li>
            ))}
        </ul>
    );
}
