import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { ApiErrorResponse, AuthResponse, ToastId, TogglePublishStatusResponse, Video, VideoIdStr } from '../types/types.ts'
import { videoService } from '../api/video.service.ts'
import type { AxiosError } from 'axios'
import { toast } from 'sonner'
import type { PublishVideoFormData, UpdateVideoFormData } from '../validators/video.validator.ts'

export const usePublishVideo = (onProgress?: (progress: number) => void) => {
    const queryClient = useQueryClient();

    return useMutation<AuthResponse<Video>, AxiosError<ApiErrorResponse>, PublishVideoFormData, ToastId>({
        mutationFn: (payload) => videoService.publishVideo(payload, onProgress),

        onMutate: () => {
            onProgress?.(0);
            return {
                toastId: toast.loading('Uploading and processing video asset...')
            };
        },

        onSuccess: (response, _, context) => {
            queryClient.invalidateQueries({ queryKey: ['videos'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard', 'videos'] });
            toast.success(response.message || 'Video published successfully!', {
                id: context?.toastId
            });
        },

        onError: (error, _, context) => {
            const serverErrorMessage = error?.response?.data?.message || 'Failed to publish video';
            toast.error(serverErrorMessage, {
                id: context?.toastId
            });
        }
    });
};


export const useUpdateVideo = () => {

    const queryClient = useQueryClient();

    return useMutation<AuthResponse<Video>, AxiosError<ApiErrorResponse>, { videoId: VideoIdStr; payload: UpdateVideoFormData }, ToastId>({
        mutationFn: ({ videoId, payload }) => videoService.updateVideo(videoId, payload),

        onMutate: () => {
            return {
                toastId: toast.loading('Saving changes...')
            };
        },

        onSuccess: (response, variables, context) => {
            queryClient.invalidateQueries({ queryKey: ['videos'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard', 'videos'] });
            queryClient.invalidateQueries({ queryKey: ['video', variables.videoId] });

            toast.success(response.message || 'Video changes updated successfully!', {
                id: context?.toastId
            });
        },

        onError: (error, _, context) => {
            const serverErrorMessage = error?.response?.data?.message || 'Failed to update video details';
            toast.error(serverErrorMessage, {
                id: context?.toastId
            });
        }
    });
};


export const useDeleteVideo = () => {

    const queryClient = useQueryClient();

    return useMutation<AuthResponse<Record<string, never>>, AxiosError<ApiErrorResponse>, VideoIdStr, ToastId>({
        mutationFn: (videoId) => videoService.deleteVideo(videoId),

        onMutate: () => {
            return {
                toastId: toast.loading('Deleting video...')
            };
        },

        onSuccess: (response, videoId, context) => {
            queryClient.invalidateQueries({ queryKey: ['videos'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard', 'videos'] });
            queryClient.invalidateQueries({ queryKey: ['video', videoId] });

            toast.success(response.message || 'Video has been deleted', {
                id: context?.toastId
            });
        },

        onError: (error, _, context) => {
            const serverErrorMessage = error?.response?.data?.message || 'Failed to delete video';
            toast.error(serverErrorMessage, {
                id: context?.toastId
            });
        }
    });
};


export const useTogglePublish = () => {
    
    const queryClient = useQueryClient();

    return useMutation<AuthResponse<TogglePublishStatusResponse>, AxiosError<ApiErrorResponse>, VideoIdStr, ToastId>({
        mutationFn: (videoId) => videoService.togglePublishStatus(videoId),

        onMutate: () => {
            return {
                toastId: toast.loading('Updating visibility settings...')
            };
        },

        onSuccess: (response, videoId, context) => {
            queryClient.invalidateQueries({ queryKey: ['videos'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard', 'videos'] });
            queryClient.invalidateQueries({ queryKey: ['video', videoId] });
            queryClient.invalidateQueries({ queryKey: ['playlist'] });

            toast.success(response.message || 'Visibility toggled successfully!', {
                id: context?.toastId
            });
        },

        onError: (error, _, context) => {
            const serverErrorMessage = error?.response?.data?.message || 'Failed to toggle visibility status';
            toast.error(serverErrorMessage, {
                id: context?.toastId
            })
        }
    });
};