import z from 'zod'



export const playlistFormSchema = z.object({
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

export type PlaylistFormData = z.infer<typeof playlistFormSchema>;