import { z } from 'zod'

export const DiscoverCardItemSchema = z.object({
  id: z.number(),
  title: z.string(),
  rating: z.string(),
  year: z.string(),
  duration: z.string(),
  genres: z.string(),
  quality: z.string(),
  backdrop: z.string(),
  poster: z.string().optional(),
})
export type DiscoverCardItem = z.infer<typeof DiscoverCardItemSchema>

export const TmdbGenreItemSchema = z.object({
  id: z.number(),
  name: z.string(),
})

export const TmdbGenreResponseSchema = z.object({
  genres: z.array(TmdbGenreItemSchema),
})

// TMDB discover/movie response schema
export const TmdbDiscoverMovieSchema = z.object({
  id: z.number(),
  title: z.string().optional(),
  vote_average: z.number().optional(),
  release_date: z.string().optional(),
  genre_ids: z.array(z.number()).optional(),
  backdrop_path: z.string().nullable(),
  poster_path: z.string().nullable(),
})

export const TmdbDiscoverResponseSchema = z.object({
  results: z.array(TmdbDiscoverMovieSchema),
})

// TMDB discover/tv response schema
export const TmdbDiscoverTvSchema = z.object({
  id: z.number(),
  name: z.string().optional(),
  vote_average: z.number().optional(),
  first_air_date: z.string().optional(),
  genre_ids: z.array(z.number()).optional(),
  backdrop_path: z.string().nullable(),
  poster_path: z.string().nullable(),
})

export const TmdbDiscoverTvResponseSchema = z.object({
  results: z.array(TmdbDiscoverTvSchema),
})