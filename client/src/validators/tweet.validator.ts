import z from 'zod'



export const tweetFormSchema = z.object({
    content: z
        .string({ error: 'Tweet is required' })
        .trim()
        .min(1, 'Tweet must be at least 1 character')
        .max(280, 'Tweet must not exceed 280 characters')
});

export type TweetForm = z.infer<typeof tweetFormSchema>;