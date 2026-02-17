import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;
export interface Offer {
    id: string;
    status: OfferStatus;
    title: string;
    createdAt: Time;
    tags: Array<string>;
    description: string;
    affiliateUrl: string;
    updatedAt: Time;
    category: string;
    image?: string;
}
export interface Post {
    id: string;
    status: PostStatus;
    title: string;
    body: string;
    createdAt: Time;
    slug: string;
    updatedAt: Time;
}
export interface UserProfile {
    name: string;
}
export interface ClickEvent {
    referrer?: string;
    timestamp: Time;
    offerId: string;
}
export enum OfferStatus {
    pending = "pending",
    disabled = "disabled",
    approved = "approved"
}
export enum PostStatus {
    published = "published",
    draft = "draft",
    archived = "archived"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addOffer(title: string, description: string, image: string | null, affiliateUrl: string, category: string, tags: Array<string>, status: OfferStatus): Promise<string>;
    adminLogin(email: string, passwordHash: Uint8Array): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createAdmin(email: string, passwordHash: Uint8Array): Promise<void>;
    createPost(id: string, title: string, slug: string, body: string): Promise<void>;
    deleteOffer(id: string): Promise<void>;
    deletePost(id: string): Promise<void>;
    getAllOffers(): Promise<Array<Offer>>;
    getAllPosts(): Promise<Array<Post>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getClickCount(offerId: string): Promise<bigint>;
    getClickEvents(offerId: string): Promise<Array<ClickEvent>>;
    getOffer(id: string): Promise<Offer>;
    getOfferUrl(offerId: string, referrer: string | null): Promise<string>;
    getOffersByCategory(category: string): Promise<Array<Offer>>;
    getOffersByStatus(status: OfferStatus): Promise<Array<Offer>>;
    getOffersByTag(tag: string): Promise<Array<Offer>>;
    getPost(id: string): Promise<Post>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    recordClick(offerId: string, referrer: string | null): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    seedData(): Promise<void>;
    updateOffer(id: string, title: string, description: string, image: string | null, affiliateUrl: string, category: string, tags: Array<string>, status: OfferStatus): Promise<void>;
    updateOfferStatus(id: string, newStatus: OfferStatus): Promise<void>;
    updatePost(id: string, title: string, slug: string, body: string, status: PostStatus): Promise<void>;
    updatePostStatus(id: string, newStatus: PostStatus): Promise<void>;
}
