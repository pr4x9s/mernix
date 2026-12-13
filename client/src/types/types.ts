import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react';

export interface Config {
    baseUrl: string;
}

export type TabItems<T> = {
    id: T;
	name: string;
	icon: LucideIcon;
}[];

export interface User {
    _id: string;
    username: string;
    email: string;
    firstName: string;
    lastName: string;
    avatar: string;
    coverImage?: string;
    watchHistory: string[];
    createdAt: string;
    updatedAt: string;
    password?: string;
}

export interface Video {
    _id: string;
    videoFile: string;
    thumbnail: string;
    title: string;
    description: string;
    duration: number;
    views: number;
    isPublished: boolean;
    owner: string | User; 
    createdAt: string;
    updatedAt: string;
}

export interface ConfirmationModalProps {
	isOpen: boolean;
	onClose: () => void;
	onConfirm: () => void;
	title: string;
	description: ReactNode;
	confirmText?: string;
	cancelText?: string;
	isPending?: boolean;
}

export interface AuthResponse<T> {
    statusCode: number;
    data: T;
    message: string;
    success: boolean;
}

export interface ValidationError {
    field?: string;
    message: string;
}

export interface ApiErrorResponse {
    statusCode: number;
    success: boolean;
    message: string;
    errors: ValidationError[];
    data: null;
}

export interface ToastId {
    toastId: string | number;
}

export interface PaginatedResponse<T> {
    docs: T[],
    totalDocs: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
    nextPage: number | null;
    prevPage: number | null;
    message?: string;
}

export interface GetVideosQueryParams {
    page?: number;
    limit?: number;
    searchQuery?: string;
    sortBy?: string;
    sortType?: 'asc' | 'desc';
    userId?: string;
    videoId?: VideoIdStr;
}

export interface PublishVideoPayload {
    title: string;
    description: string;
    videoFile: File;
    thumbnail: File;
}

export interface UpdateVideoPayload {
    title: string;
    description: string;
    thumbnail?: File;
}

export interface TogglePublishStatusResponse {
    videoId: string;
    isPublished: boolean;
}

export type VideoIdStr = string;

export interface ChannelStatsResponse {
    totalVideos: number;
    totalViews: number;
    subscribers: number;
    totalLikes: number;
}

export type ChannelVideosPaginatedResponse = PaginatedResponse<VideoFeedItem>;

export interface ToggleLikeResponse {
    isLiked: boolean;
}

export type LikedVideosPaginatedResponse = PaginatedResponse<VideoFeedItem>;

export type GetLikedVideosQueryParams = GetVideosQueryParams;

export interface ToggleSubscriptionResponse {
    isSubscribed: boolean;
}

export interface SubscribedChannelItem {
    _id: string;
    channel: SubscribedChannel;
    createdAt: string;
}

export interface ChannelSubscriberItem {
    _id: string;
    subscriber: ChannelSubscriberUser;
    createdAt: string;
}

export type PlaylistIdStr = string;

export interface PlaylistItem {
    _id: PlaylistIdStr;
    name: string;
    description: string;
    videos: string[] | VideoFeedItem[];
    owner: string;
    createdAt: string;
    updatedAt: string;
}

export interface UserPlaylistSummary {
    _id: PlaylistIdStr;
    name: string;
    description: string;
    videoCount: number;
    thumbnailVideo?: string;
    updatedAt: string;
    containsVideo?: boolean;
}

// ========= Utility based types =========

export type UpdateAccountData = Partial<Pick<User, 'firstName' | 'lastName' | 'email'>>;

export interface ChangePasswordData {
    oldPassword: string;
    newPassword: string;
}

export interface ChannelProfile extends Pick<User, '_id' | 'firstName' | 'lastName' | 'username' | 'email' | 'avatar' | 'coverImage' | 'createdAt'> {
    subscribersCount: number;
    channelsSubscribedToCount: number;
    isSubscribed: boolean;
}

export type WatchHistoryVideoOwner = Pick<User, '_id' | 'firstName' | 'lastName' | 'username' | 'avatar'>;

export interface WatchHistoryVideoItem extends Omit<Video, 'owner'> {
    owner: WatchHistoryVideoOwner;
}

export type VideoOwnerDetails = Pick<User, '_id' | 'firstName' | 'lastName' | 'username' | 'avatar'>;

export interface VideoFeedItem extends Omit<Video, 'owner'> {
    owner: VideoOwnerDetails;
}

export interface VideoDetailsResponse extends Omit<Video, 'owner'> {
    owner: VideoOwnerDetails;
    likesCount: boolean;
    isLiked: boolean;
}

export type SubscribedChannel = Pick<User, 'firstName' | 'lastName' | 'username' | 'avatar'> & {
    _id: string;
    totalVideos: number;
};

export type ChannelSubscriberUser = Pick<User, 'firstName' | 'lastName' | 'username' | 'avatar'> & {
    _id: string;
};

export type SubscribedChannelsPaginatedResponse = PaginatedResponse<SubscribedChannelItem>;

export type ChannelSubscribersPaginatedResponse = PaginatedResponse<ChannelSubscriberItem>;

export interface PlaylistDetailsResponse {
    playlist: Pick<PlaylistItem, '_id' | 'name' | 'description' | 'owner'>
    videos: PaginatedResponse<VideoFeedItem>;
}

// ========= Utility based types =========