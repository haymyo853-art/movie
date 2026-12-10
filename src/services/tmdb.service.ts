import { z } from 'zod'
import {
  MovieItemSchema,
  type MediaType,
  type MovieItem,
} from '../schemas/media.schema'
import {
  TmdbGenreListSchema,
  TmdbMediaDetailSchema,
  TmdbTrendingResponseSchema,
} from '../schemas/tmdb.schema'

const API_DOMAIN = (
  import.meta.env.VITE_API_DOMAIN || 'https://api.themoviedb.org/3/'
).replace(/\/+$/, '')

const IMAGE_BASE = (
  import.meta.env.VITE_TMDB_IMAGE_URL || 'https://image.tmdb.org/t/p/original'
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
  const url = new URL(`${API_DOMAIN}${path}`)
  if (!API_TOKEN && API_KEY) {
    url.searchParams.set('api_key', API_KEY)
  }
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, value)
  })
  return url.toString()
}

function formatDuration(minutes?: number | null): string {
  if (!minutes || minutes <= 0) return 'N/A'
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return hours > 0 ? `${hours} h ${mins} min` : `${mins} min`
}
async function fetchGenreMap(mediaType: MediaType, headers: HeadersInit) {
  const res = await fetch(
    buildUrl(`/genre/${mediaType}/list`, { language: 'en-US' }),
    { headers }
  )
  const genreMap = new Map<number, string>()
  if (!res.ok) return genreMap

  const parsed = TmdbGenreListSchema.safeParse(await res.json())
  if (parsed.success) {
    parsed.data.genres.forEach((g) => genreMap.set(g.id, g.name))
  }
  return genreMap
}
export async function fetchTrendingMovies(
  mediaType: MediaType
): Promise<MovieItem[]> {
  const headers = getHeaders()
  const genreMap = await fetchGenreMap(mediaType, headers)

  const trendingRes = await fetch(
    buildUrl(`/trending/${mediaType}/day`, { language: 'en-US' }),
    { headers }
  )
  if (!trendingRes.ok) {
    throw new Error(`TMDB Error: ${trendingRes.status}`)
  }

  const parsedTrending = TmdbTrendingResponseSchema.parse(
    await trendingRes.json()
  )

  const topItems = parsedTrending.results
    .filter((item) => Boolean(item.backdrop_path && item.poster_path))
    .slice(0, 8)

  const results = await Promise.all(
    topItems.map(async (raw) => {
      let runtimeMinutes: number | undefined
      let tagline: string | undefined
      let detailGenres: string[] = []

      try {
        const detailRes = await fetch(
          buildUrl(`/${mediaType}/${raw.id}`, { language: 'en-US' }),
          { headers }
        )
        if (detailRes.ok) {
          const parsedDetail = TmdbMediaDetailSchema.safeParse(
            await detailRes.json()
          )
          if (parsedDetail.success) {
            runtimeMinutes =
              parsedDetail.data.runtime ??
              parsedDetail.data.episode_run_time?.[0]
            tagline = parsedDetail.data.tagline || undefined
            detailGenres =
              parsedDetail.data.genres?.map((g) => g.name) ?? []
          }
        }
      } catch {
        // fallback to trending data
      }

      const title = (raw.title || raw.name || 'UNTITLED').toUpperCase()
      const dateStr = raw.release_date || raw.first_air_date || ''
      const year = dateStr ? dateStr.slice(0, 4) : 'N/A'

      const genres =
        detailGenres.length > 0
          ? detailGenres.slice(0, 3).join(', ')
          : (raw.genre_ids ?? [])
              .map((id) => genreMap.get(id))
              .filter((name): name is string => Boolean(name))
              .slice(0, 3)
              .join(', ') || 'Drama'

      return MovieItemSchema.parse({
        id: raw.id,
        title,
        subtitle: tagline ? tagline.toUpperCase() : undefined,
        rating: raw.vote_average ? raw.vote_average.toFixed(1) : 'N/A',
        year,
        duration:
          mediaType === 'tv' && !runtimeMinutes
            ? 'TV Series'
            : formatDuration(runtimeMinutes),
        genres,
        quality: 'HD',
        backdrop: `${IMAGE_BASE}${raw.backdrop_path}`,
        poster: `${IMAGE_BASE}${raw.poster_path}`,
      })
    })
  )

  return z.array(MovieItemSchema).parse(results)
}