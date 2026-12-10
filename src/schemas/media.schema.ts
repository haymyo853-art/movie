import { z } from 'zod'

export const ActiveTabSchema = z.enum(['MOVIES', 'TV SHOWS'])
export type ActiveTab = z.infer<typeof ActiveTabSchema>

export const MediaTypeSchema = z.enum(['movie', 'tv'])
export type MediaType = z.infer<typeof MediaTypeSchema>

export const MovieItemSchema = z.object({
  id: z.number(),
  title: z.string(),
  subtitle: z.string().optional(),
  rating: z.string(),
  year: z.string(),
  duration: z.string(),
  genres: z.string(),
  quality: z.string().optional(),
  backdrop: z.string(),
  poster: z.string(),
})
export type MovieItem = z.infer<typeof MovieItemSchema>