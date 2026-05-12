import {ContentCardTransition} from "@/components/ui/content-card-transition";
import {ContentTile} from "@/components/ui/content-tile";

import type {WorkListItem} from "@/lib/data/works";
import {formatMonth} from "@/lib/utils/date-format";

type WorkTileProps = {
    priority?: boolean;
    work: WorkListItem;
};

export function WorkTile({priority = false, work}: WorkTileProps) {
    return (
        <ContentCardTransition name={`work-list-item-${work.slug}`}>
            <ContentTile
                description={work.summary}
                getTagHref={(tag) => `/works/tags/${tag.slug}`}
                href={`/works/${work.slug}`}
                imageUrl={work.coverImageUrl}
                meta={formatPeriod(work)}
                priority={priority}
                tags={work.tags}
                title={work.title}
                variant="work"
            />
        </ContentCardTransition>
    );
}

function formatPeriod(work: WorkListItem): string {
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
