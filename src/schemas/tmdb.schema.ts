import { z } from 'zod'

export const TmdbGenreSchema = z.object({
  id: z.number(),
  name: z.string(),
})
export type TmdbGenre = z.infer<typeof TmdbGenreSchema>

export const TmdbGenreListSchema = z.object({
  genres: z.array(TmdbGenreSchema),
})
export type TmdbGenreList = z.infer<typeof TmdbGenreListSchema>

export const TmdbTrendingItemSchema = z.object({
  id: z.number(),
  title: z.string().optional(),
  name: z.string().optional(),
  vote_average: z.number().default(0),
  release_date: z.string().optional(),
  first_air_date: z.string().optional(),
  backdrop_path: z.string().nullable(),
  poster_path: z.string().nullable(),
  genre_ids: z.array(z.number()).optional(),
})
export type TmdbTrendingItem = z.infer<typeof TmdbTrendingItemSchema>

export const TmdbTrendingResponseSchema = z.object({
  results: z.array(TmdbTrendingItemSchema),
})
export type TmdbTrendingResponse = z.infer<typeof TmdbTrendingResponseSchema>

export const TmdbMediaDetailSchema = z.object({
  runtime: z.number().nullable().optional(),
  episode_run_time: z.array(z.number()).optional(),
  tagline: z.string().nullable().optional(),
  genres: z.array(TmdbGenreSchema).optional(),
})
export type TmdbMediaDetail = z.infer<typeof TmdbMediaDetailSchema>