import type {TagItem} from "@/lib/data/tags";

export type TagRelationRow = {
    tags: TagItem | null;
};

export function mapTagRelations(relations: TagRelationRow[]): TagItem[] {
    return relations
        .flatMap((relation) => relation.tags ? [relation.tags] : [])
        .toSorted((first, second) => first.name.localeCompare(second.name));
}

export function collectUniqueTags(items: {tags: TagItem[]}[]): TagItem[] {
    return [...new Map(
        items.flatMap((item) => item.tags).map((tag) => [tag.slug, tag]),
    ).values()].toSorted((first, second) => first.name.localeCompare(second.name));
}
