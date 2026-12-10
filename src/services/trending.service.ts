import { z } from 'zod'
import {
  DiscoverCardItemSchema,
  TmdbDiscoverResponseSchema,
  TmdbDiscoverTvResponseSchema,
  TmdbGenreResponseSchema,
  type DiscoverCardItem,
} from '../schemas/discover.schema'

const API_DOMAIN = (
  import.meta.env.VITE_API_DOMAIN || 'https://api.themoviedb.org/3/'
).replace(/\/+$/, '')

const TRENDING_MOVIE_ENDPOINT = 'trending/movie'
const TRENDING_TV_ENDPOINT = 'trending/tv'

const IMAGE_BASE = (
  import.meta.env.VITE_TMDB_IMAGE_URL || 'https://image.tmdb.org/t/p/w780'
).replace(/\/+$/, '')

const API_TOKEN = (import.meta.env.VITE_API_TOKEN as string | undefined)?.trim()
const API_KEY = (import.meta.env.VITE_API_KEY as string | undefined)?.trim()

function getHeaders(): HeadersInit {
  if (API_TOKEN) {
    return {
      Authorization: `Bearer ${API_TOKEN}`,
      accept: 'application/json',
    }
  }
  return { accept: 'application/json' }
}

function buildUrl(path: string, params: Record<string, string> = {}): string {
  const url = new URL(`${API_DOMAIN}/${path.replace(/^\/+/, '')}`)
  if (!API_TOKEN && API_KEY) {
    url.searchParams.set('api_key', API_KEY)
  }
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v))
  return url.toString()
}

async function fetchGenreMap(
  endpoint: 'genre/movie/list' | 'genre/tv/list',
  headers: HeadersInit
) {
  const genreMap: Record<number, string> = {}
  try {
    const res = await fetch(buildUrl(endpoint, { language: 'en-US' }), {
      headers,
      cache: 'no-store',
    })
    if (!res.ok) return genreMap
    const parsed = TmdbGenreResponseSchema.safeParse(await res.json())
    if (parsed.success) {
      for (const g of parsed.data.genres) {
        genreMap[g.id] = g.name
      }
    }
  } catch {
    // ignore genre fetch error
  }
  return genreMap
}

export type TrendingPageResult = {
  items: DiscoverCardItem[]
  page: number
  totalPages: number
}

// 1. Trending Movies API (`trending/movie/{time_window}`)
export async function fetchTrendingMovies(
  page = 1,
  timeWindow: 'day' | 'week' = 'week'
): Promise<TrendingPageResult> {
  const safePage = Math.max(1, page)
  const headers = getHeaders()
  const genreMap = await fetchGenreMap('genre/movie/list', headers)

  const res = await fetch(
    buildUrl(`${TRENDING_MOVIE_ENDPOINT}/${timeWindow}`, {
      language: 'en-US',
      page: String(safePage),
    }),
    {
      headers,
      cache: 'no-store',
    }
  )

  if (!res.ok) {
    throw new Error(`TMDB trending/movie error: ${res.status}`)
  }

  const rawJson = await res.json()
  const parsed = TmdbDiscoverResponseSchema.parse(rawJson)

  const apiTotalPages =
    typeof rawJson?.total_pages === 'number' && rawJson.total_pages > 0
      ? rawJson.total_pages
      : 10

  const items = parsed.results
    .filter((m) => Boolean(m.backdrop_path || m.poster_path))
    .slice(0, 8)
    .map((raw) => {
      const imagePath = raw.backdrop_path || raw.poster_path!
      const posterPath = raw.poster_path || raw.backdrop_path!
      const year = raw.release_date ? raw.release_date.slice(0, 4) : '2026'
      const genres =
        (raw.genre_ids || [])
          .map((id) => genreMap[id])
          .filter((name) => Boolean(name))
          .slice(0, 2)
          .join(', ') || 'Action, Adventure'

      return DiscoverCardItemSchema.parse({
        id: raw.id,
        title: raw.title || 'Untitled',
        rating: raw.vote_average ? raw.vote_average.toFixed(1) : '6.5',
        year,
        duration: '1 h 49 min',
        genres,
        quality: 'HD',
        backdrop: `${IMAGE_BASE}${imagePath}`,
        poster: `${IMAGE_BASE}${posterPath}`,
      })
    })

  return {
    items: z.array(DiscoverCardItemSchema).parse(items),
    page: safePage,
    totalPages: apiTotalPages,
  }
}

// 2. Trending TV Shows API (`trending/tv/{time_window}`)
export async function fetchTrendingTvShows(
  page = 1,
  timeWindow: 'day' | 'week' = 'week'
): Promise<TrendingPageResult> {
  const safePage = Math.max(1, page)
  const headers = getHeaders()
  const genreMap = await fetchGenreMap('genre/tv/list', headers)

  const res = await fetch(
    buildUrl(`${TRENDING_TV_ENDPOINT}/${timeWindow}`, {
      language: 'en-US',
      page: String(safePage),
    }),
    {
      headers,
      cache: 'no-store',
    }
  )

  if (!res.ok) {
    throw new Error(`TMDB trending/tv error: ${res.status}`)
  }

  const rawJson = await res.json()
  const parsed = TmdbDiscoverTvResponseSchema.parse(rawJson)

  const apiTotalPages =
    typeof rawJson?.total_pages === 'number' && rawJson.total_pages > 0
      ? rawJson.total_pages
      : 10

  const items = parsed.results
    .filter((m) => Boolean(m.backdrop_path || m.poster_path))
    .slice(0, 8)
    .map((raw) => {
      const imagePath = raw.backdrop_path || raw.poster_path!
      const posterPath = raw.poster_path || raw.backdrop_path!
      const year = raw.first_air_date ? raw.first_air_date.slice(0, 4) : '2026'
      const genres =
        (raw.genre_ids || [])
          .map((id) => genreMap[id])
          .filter((name) => Boolean(name))
          .slice(0, 2)
          .join(', ') || 'Drama, Sci-Fi'

      return DiscoverCardItemSchema.parse({
        id: raw.id,
        title: raw.name || 'Untitled Show',
        rating: raw.vote_average ? raw.vote_average.toFixed(1) : '7.0',
        year,
        duration: '45 min',
        genres,
        quality: 'HD',
        backdrop: `${IMAGE_BASE}${imagePath}`,
        poster: `${IMAGE_BASE}${posterPath}`,
      })
    })

  return {
    items: z.array(DiscoverCardItemSchema).parse(items),
    page: safePage,
    totalPages: apiTotalPages,
  }
}