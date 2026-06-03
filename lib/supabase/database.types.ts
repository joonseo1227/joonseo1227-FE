export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[];

export type Database = {
    public: {
        Tables: {
            admin_users: {
                Row: {
                    created_at: string;
                    user_id: string;
                };
                Insert: {
                    created_at?: string;
                    user_id: string;
                };
                Update: {
                    created_at?: string;
                    user_id?: string;
                };
                Relationships: [];
            };
            home_featured_works: {
                Row: {
                    display_order: number;
                    id: string;
                    work_id: string;
                };
                Insert: {
                    display_order: number;
                    id?: string;
                    work_id: string;
                };
                Update: {
                    display_order?: number;
                    id?: string;
                    work_id?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "home_featured_works_work_id_fkey";
                        columns: ["work_id"];
                        isOneToOne: true;
                        referencedRelation: "works";
                        referencedColumns: ["id"];
                    },
                ];
            };
            post_tags: {
                Row: {
                    post_id: string;
                    tag_id: string;
                };
                Insert: {
                    post_id: string;
                    tag_id: string;
                };
                Update: {
                    post_id?: string;
                    tag_id?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "post_tags_post_id_fkey";
                        columns: ["post_id"];
                        isOneToOne: false;
                        referencedRelation: "posts";
                        referencedColumns: ["id"];
                    },
                    {
                        foreignKeyName: "post_tags_tag_id_fkey";
                        columns: ["tag_id"];
                        isOneToOne: false;
                        referencedRelation: "tags";
                        referencedColumns: ["id"];
                    },
                ];
            };
            posts: {
                Row: {
                    content: string;
                    cover_image_path: string | null;
                    created_at: string;
                    excerpt: string;
                    id: string;
                    published_at: string | null;
                    slug: string;
                    status: "draft" | "published" | "unlisted" | "archived";
                    title: string;
                    updated_at: string;
                };
                Insert: {
                    content: string;
                    cover_image_path?: string | null;
                    created_at?: string;
                    excerpt: string;
                    id?: string;
                    published_at?: string | null;
                    slug: string;
                    status?: "draft" | "published" | "unlisted" | "archived";
                    title: string;
                    updated_at?: string;
                };
                Update: {
                    content?: string;
                    cover_image_path?: string | null;
                    created_at?: string;
                    excerpt?: string;
                    id?: string;
                    published_at?: string | null;
                    slug?: string;
                    status?: "draft" | "published" | "unlisted" | "archived";
                    title?: string;
                    updated_at?: string;
                };
                Relationships: [];
            };
            tags: {
                Row: {
                    id: string;
                    name: string;
                    slug: string;
                };
                Insert: {
                    id?: string;
                    name: string;
                    slug: string;
                };
                Update: {
                    id?: string;
                    name?: string;
                    slug?: string;
                };
                Relationships: [];
            };
            work_sections: {
                Row: {
                    body: string;
                    created_at: string;
                    display_order: number;
                    id: string;
                    title: string | null;
                    updated_at: string;
                    work_id: string;
                };
                Insert: {
                    body: string;
                    created_at?: string;
                    display_order: number;
                    id?: string;
                    title?: string | null;
                    updated_at?: string;
                    work_id: string;
                };
                Update: {
                    body?: string;
                    created_at?: string;
                    display_order?: number;
                    id?: string;
                    title?: string | null;
                    updated_at?: string;
                    work_id?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "work_sections_work_id_fkey";
                        columns: ["work_id"];
                        isOneToOne: false;
                        referencedRelation: "works";
                        referencedColumns: ["id"];
                    },
                ];
            };
            work_gallery_images: {
                Row: {
                    alt_text: string;
                    caption: string | null;
                    created_at: string;
                    display_order: number;
                    height: number;
                    id: string;
                    image_path: string;
                    updated_at: string;
                    width: number;
                    work_id: string;
                };
                Insert: {
                    alt_text: string;
                    caption?: string | null;
                    created_at?: string;
                    display_order: number;
                    height: number;
                    id?: string;
                    image_path: string;
                    updated_at?: string;
                    width: number;
                    work_id: string;
                };
                Update: {
                    alt_text?: string;
                    caption?: string | null;
                    created_at?: string;
                    display_order?: number;
                    height?: number;
                    id?: string;
                    image_path?: string;
                    updated_at?: string;
                    width?: number;
                    work_id?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "work_gallery_images_work_id_fkey";
                        columns: ["work_id"];
                        isOneToOne: false;
                        referencedRelation: "works";
                        referencedColumns: ["id"];
                    },
                ];
            };
            work_links: {
                Row: {
                    created_at: string;
                    display_order: number;
                    id: string;
                    label: string;
                    updated_at: string;
                    url: string;
                    work_id: string;
                };
                Insert: {
                    created_at?: string;
                    display_order: number;
                    id?: string;
                    label: string;
                    updated_at?: string;
                    url: string;
                    work_id: string;
                };
                Update: {
                    created_at?: string;
                    display_order?: number;
                    id?: string;
                    label?: string;
                    updated_at?: string;
                    url?: string;
                    work_id?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "work_links_work_id_fkey";
                        columns: ["work_id"];
                        isOneToOne: false;
                        referencedRelation: "works";
                        referencedColumns: ["id"];
                    },
                ];
            };
            work_tags: {
                Row: {
                    tag_id: string;
                    work_id: string;
                };
                Insert: {
                    tag_id: string;
                    work_id: string;
                };
                Update: {
                    tag_id?: string;
                    work_id?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "work_tags_tag_id_fkey";
                        columns: ["tag_id"];
                        isOneToOne: false;
                        referencedRelation: "tags";
                        referencedColumns: ["id"];
                    },
                    {
                        foreignKeyName: "work_tags_work_id_fkey";
                        columns: ["work_id"];
                        isOneToOne: false;
                        referencedRelation: "works";
                        referencedColumns: ["id"];
                    },
                ];
            };
            works: {
                Row: {
                    cover_image_path: string | null;
                    created_at: string;
                    ended_at: string | null;
                    id: string;
                    role: string | null;
                    slug: string;
                    started_at: string | null;
                    status: "draft" | "published" | "archived";
                    summary: string;
                    title: string;
                    updated_at: string;
                };
                Insert: {
                    cover_image_path?: string | null;
                    created_at?: string;
                    ended_at?: string | null;
                    id?: string;
                    role?: string | null;
                    slug: string;
                    started_at?: string | null;
                    status?: "draft" | "published" | "archived";
                    summary: string;
                    title: string;
                    updated_at?: string;
                };
                Update: {
                    cover_image_path?: string | null;
                    created_at?: string;
                    ended_at?: string | null;
                    id?: string;
                    role?: string | null;
                    slug?: string;
                    started_at?: string | null;
                    status?: "draft" | "published" | "archived";
                    summary?: string;
                    title?: string;
                    updated_at?: string;
                };
                Relationships: [];
            };
        };
        Views: Record<string, never>;
        Functions: Record<string, never>;
        Enums: Record<string, never>;
        CompositeTypes: Record<string, never>;
    };
};
