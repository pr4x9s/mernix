import type { AuthResponse, GetVideosQueryParams, PaginatedResponse, PlaylistDetailsResponse, PlaylistIdStr, PlaylistItem, UserPlaylistSummary, VideoIdStr } from '../types/types.ts'
import type { PlaylistFormData } from '../validators/playlist.validator.ts'
import api from './api.ts'



export const playlistService = {

    // ====== 1. Get User Playlists ======
    getUserPlaylists: async (userId: string, params?: GetVideosQueryParams): Promise<AuthResponse<PaginatedResponse<UserPlaylistSummary>>> => {
        const response = await api.get<AuthResponse<PaginatedResponse<UserPlaylistSummary>>>(`/playlists/get-user-playlists/${userId}`, { params });

        return response.data;
    },
    // ====== 1. Get User Playlists ======

    // ====== 2. Get Playlist by ID ======
    getPlaylistById: async (playlistId: PlaylistIdStr, params?: GetVideosQueryParams): Promise<AuthResponse<PlaylistDetailsResponse>> => {
        const response = await api.get<AuthResponse<PlaylistDetailsResponse>>(`/playlists/get-playlist-by-id/${playlistId}`, { params });

        return response.data;
    },
    // ====== 2. Get Playlist by ID ======
    
    // ====== 3. Create Playlist ======
    createPlaylist: async (data: PlaylistFormData): Promise<AuthResponse<PlaylistItem>> => {
        const response = await api.post<AuthResponse<PlaylistItem>>('/playlists/create-playlist', data);

        return response.data;
    },
    // ====== 3. Create Playlist ======
    
    // ====== 4. Update Playlist ======
    updatePlaylist: async (playlistId: PlaylistIdStr, data: PlaylistFormData): Promise<AuthResponse<PlaylistItem>> => {
        const response = await api.patch<AuthResponse<PlaylistItem>>(`/playlists/update-playlist/${playlistId}`, data);

        return response.data;
    },
    // ====== 4. Update Playlist ======
    
    // ====== 5. Delete Playlist ======
    deletePlaylist: async (playlistId: PlaylistIdStr): Promise<AuthResponse<Record<string, never>>> => {
        const response = await api.delete<AuthResponse<Record<string, never>>>(`/playlists/delete-playlist/${playlistId}`);

        return response.data;
    },
    // ====== 5. Delete Playlist ======
    
    // ====== 6. Add Video To Playlist ======
    addVideoToPlaylist: async (playlistId: PlaylistIdStr, videoId: VideoIdStr): Promise<AuthResponse<PlaylistItem>> => {
        const response = await api.patch<AuthResponse<PlaylistItem>>(`/playlists/add-video-to-playlist/${playlistId}/${videoId}`);

        return response.data;
    },
    // ====== 6. Add Video To Playlist ======
    
    // ====== 6. Add Video To Playlist ======
    removeVideoFromPlaylist: async (playlistId: PlaylistIdStr, videoId: VideoIdStr): Promise<AuthResponse<PlaylistItem>> => {
        const response = await api.patch<AuthResponse<PlaylistItem>>(`/playlists/remove-video-from-playlist/${playlistId}/${videoId}`);

        return response.data;
    },
    // ====== 7. Remove Video From Playlist ======
};