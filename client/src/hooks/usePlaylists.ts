import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { ApiErrorResponse, AuthResponse, GetVideosQueryParams, PaginatedResponse, PlaylistDetailsResponse, PlaylistIdStr, PlaylistItem, ToastId, UserPlaylistSummary, VideoIdStr } from '../types/types.ts'
import { playlistService } from '../api/playlist.service.ts'
import type { PlaylistFormData } from '../validators/playlist.validator.ts'
import { toast } from 'sonner'
import type { AxiosError } from 'axios'



export const useUserPlaylists = (userId?: string, params: Omit<GetVideosQueryParams, 'page'> = {}, enabled = true) => {
    const { limit = 10, sortBy, sortType, searchQuery, videoId } = params;

    return useInfiniteQuery<AuthResponse<PaginatedResponse<UserPlaylistSummary>>, AxiosError<ApiErrorResponse>>({
        queryKey: ['playlists', 'user', userId, { limit, sortBy, sortType, searchQuery, videoId }],
        
        queryFn: async ({ pageParam = 1 }) => {
            return playlistService.getUserPlaylists(userId!, {
                ...params,
                page: pageParam as number,
                limit,
            });
        },
        
        initialPageParam: 1,
        
        getNextPageParam: (lastPage) => lastPage.data.hasNextPage && lastPage.data.nextPage ? lastPage.data.nextPage : undefined,
        
        placeholderData: (previousData) => previousData,
        
        staleTime: 2 * 60 * 1000,
        
        enabled: Boolean(userId) && enabled,
    });
};


export const usePlaylistById = (playlistId?: PlaylistIdStr, params: Omit<GetVideosQueryParams, 'page'> = {}, enabled = true) => {
    const { limit = 10, sortBy, sortType, searchQuery } = params;
    
    return useInfiniteQuery<AuthResponse<PlaylistDetailsResponse>, AxiosError<ApiErrorResponse>>({
        queryKey: ['playlist', playlistId, { limit, sortBy, sortType, searchQuery }],

        queryFn: ({ pageParam = 1 }) => {
            return playlistService.getPlaylistById(playlistId!, {
                ...params,
                page: pageParam as number,
                limit,
            });
        },

        initialPageParam: 1,

        getNextPageParam: (lastPage) => lastPage.data.videos.hasNextPage && lastPage.data.videos.nextPage ? lastPage.data.videos.nextPage : undefined,

        placeholderData: (previousData) => previousData,

        staleTime: 2 * 60 * 1000,

        enabled: Boolean(playlistId) && enabled
    });
};


export const useCreatePlaylist = () => {
    const queryClient = useQueryClient();

    return useMutation<AuthResponse<PlaylistItem>, AxiosError<ApiErrorResponse>, PlaylistFormData, ToastId>({
        mutationFn: (payload) => playlistService.createPlaylist(payload),

        onMutate: () => {
            return {
                toastId: toast.loading('Creating playlist...')
            }
        },

        onSuccess: (response, _, context) => {
            queryClient.invalidateQueries({ queryKey: ['playlists', 'user'] });
            toast.success(response.message || 'Playlist created successfully!', {
                id: context?.toastId
            });
        },

        onError: (error, _, context) => {
            const serverErrorMessage = error?.response?.data?.message || 'Failed to create playlist';
            toast.error(serverErrorMessage, {
                id: context?.toastId
            });
        }
    });
};


export const useUpdatePlaylist = () => {
    const queryClient = useQueryClient();

    return useMutation<AuthResponse<PlaylistItem>, AxiosError<ApiErrorResponse>, { playlistId: PlaylistIdStr, payload: PlaylistFormData }, ToastId>({
        mutationFn: ({ playlistId, payload }) => playlistService.updatePlaylist(playlistId, payload),

        onMutate: () => {
            return {
                toastId: toast.loading('Updating playlist...')
            }
        },

        onSuccess: (response, variables, context) => {
            queryClient.invalidateQueries({ queryKey: ['playlists', 'user'] });
            queryClient.invalidateQueries({ queryKey: ['playlist', variables.playlistId] });
            toast.success(response.message || 'Playlist updated successfully!', {
                id: context?.toastId
            });
        },

        onError: (error, _, context) => {
            const serverErrorMessage = error?.response?.data?.message || 'Failed to update playlist';
            toast.error(serverErrorMessage, {
                id: context?.toastId
            });
        }
    });
};


export const useDeletePlaylist = () => {
    const queryClient = useQueryClient();

    return useMutation<AuthResponse<Record<string, never>>, AxiosError<ApiErrorResponse>, PlaylistIdStr, ToastId>({
        mutationFn: (playlistId) => playlistService.deletePlaylist(playlistId),

        onMutate: () => {
            return {
                toastId: toast.loading('Deleting playlist...')
            }
        },

        onSuccess: (response, playlistId, context) => {
            queryClient.invalidateQueries({ queryKey: ['playlists', 'user'] });
            queryClient.invalidateQueries({ queryKey: ['playlist', playlistId] });
            toast.success(response.message || 'Playlist deleted successfully!', {
                id: context?.toastId
            });
        },

        onError: (error, _, context) => {
            const serverErrorMessage = error?.response?.data?.message || 'Failed to delete playlist';
            toast.error(serverErrorMessage, {
                id: context?.toastId
            });
        }
    });
};


export const useAddVideoToPlaylist = () => {
    const queryClient = useQueryClient();

    return useMutation<AuthResponse<PlaylistItem>, AxiosError<ApiErrorResponse>, { playlistId: PlaylistIdStr, videoId: VideoIdStr }, ToastId>({
        mutationFn: ({ playlistId, videoId }) => playlistService.addVideoToPlaylist(playlistId, videoId),

        onMutate: () => {
            return {
                toastId: toast.loading('Adding video to playlist...')
            }
        },

        onSuccess: (response, variables, context) => {
            queryClient.invalidateQueries({ queryKey: ['playlists', 'user'] });
            queryClient.invalidateQueries({ queryKey: ['playlist', variables.playlistId] });
            toast.success(response.message || 'Video added to playlist!', {
                id: context?.toastId
            });
        },

        onError: (error, _, context) => {
            const serverErrorMessage = error?.response?.data?.message || 'Failed to add video to playlist';
            toast.error(serverErrorMessage, {
                id: context?.toastId
            });
        }
    });
};


export const useRemoveVideoToPlaylist = () => {
    const queryClient = useQueryClient();

    return useMutation<AuthResponse<PlaylistItem>, AxiosError<ApiErrorResponse>, { playlistId: PlaylistIdStr, videoId: VideoIdStr }, ToastId>({
        mutationFn: ({ playlistId, videoId }) => playlistService.removeVideoFromPlaylist(playlistId, videoId),

        onMutate: () => {
            return {
                toastId: toast.loading('Removing video from playlist...')
            }
        },

        onSuccess: (response, variables, context) => {
            queryClient.invalidateQueries({ queryKey: ['playlists', 'user'] });
            queryClient.invalidateQueries({ queryKey: ['playlist', variables.playlistId] });
            toast.success(response.message || 'Video removed from playlist!', {
                id: context?.toastId
            });
        },

        onError: (error, _, context) => {
            const serverErrorMessage = error?.response?.data?.message || 'Failed to remove video from playlist';
            toast.error(serverErrorMessage, {
                id: context?.toastId
            });
        }
    });
};