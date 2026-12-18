import z from 'zod'
import { objectIdSchema } from './video.validator.ts'



export const playlistBodySchema = z.object({
    name: z
        .string({ error: 'Playlist name is required' })
        .trim()
        .min(3, 'Playlist name must be at least 3 characters long')
        .max(150, 'Playlist name must not exceed 150 characters'),
    description: z
        .string({ error: 'Playlist description is required' })
        .trim()
        .min(5, 'Playlist description must be at least 5 characters long')
        .max(2000, 'Playlist description must not exceed 2000 characters')
});

export type PlaylistBody = z.infer<typeof playlistBodySchema>;



export const playlistParamsSchema = z.object({
    playlistId: objectIdSchema,
    videoId: objectIdSchema.optional()
});

export type PlaylistParams = z.infer<typeof playlistParamsSchema>;



export const getUserPlaylistsQuerySchema = z.object({
    page: z
        .string()
        .default('1')
        .refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
            error: 'Page must be a positive integer'
        }),
    limit: z
        .string()
        .default('10')
        .refine((val) => !isNaN(Number(val)) && Number(val) > 0 && Number(val) <= 100, {
            error: 'Limit must be between 1 and 100'
        }),
    videoId: objectIdSchema.optional()
}).partial();

export type GetUserPlaylistsQueryType = z.infer<typeof getUserPlaylistsQuerySchema>;