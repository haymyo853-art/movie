import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { ChevronLeft, ChevronRight, Heart, Play, Star } from 'lucide-react'
import type { DiscoverCardItem } from '../schemas/discover.schema'
import {
  fetchDiscoverMovies,
  fetchDiscoverTvShows,
} from '../services/discover.service'


type Props = {}

const MediaHoverCard = ({ item }: { item: DiscoverCardItem }) => {
  const [isHover, setIsHover] = useState(false)
  const [imgSrc, setImgSrc] = useState(item.backdrop)
  const [liked, setLiked] = useState(false)

  const likesCount = (item.id % 400) + 1 + (liked ? 1 : 0)

  useEffect(() => {
    setImgSrc(item.backdrop)
  }, [item.backdrop])

  return (
    <div className="h-[200px] w-full max-w-[400px] group relative mx-auto rounded-md overflow-hidden shadow-sm bg-slate-300/60 dark:bg-white/10">
      <img
        src={imgSrc}
        loading="lazy"
        decoding="async"
        onError={() => {
          if (item.poster && imgSrc !== item.poster) {
            setImgSrc(item.poster)
          }
        }}
        className="size-full object-cover rounded-md transition-transform duration-300 group-hover:scale-105"
        alt={item.title}
      />

      {/* Top-left Heart + Count (always visible on hover too) */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          setLiked((prev) => !prev)
        }}
        aria-label="Like"
        className="
          absolute top-2.5 left-3 z-20 flex flex-col items-center gap-0.5 text-white
          drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)] transition-transform hover:scale-105
        "
      >
        <Heart
          size={15}
          className={
            liked ? 'fill-rose-500 text-rose-500' : 'text-white/95'
          }
        />
        <span className="text-[10px] font-medium leading-none text-white/90">
          {likesCount}
        </span>
      </button>

      {/* Top-right Play Icon (always visible on hover too) */}
      <div
        className="
          absolute top-2.5 right-3 z-20 size-6 rounded-full bg-black/45 border border-white/50
          flex items-center justify-center text-white/90
        "
      >
        <Play size={11} className="fill-white text-white ml-0.5" />
      </div>

      {/* Hover details overlay */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: isHover ? 1 : 0 }}
        onHoverStart={() => setIsHover(true)}
        onHoverEnd={() => setIsHover(false)}
        className="absolute inset-0 z-10 flex flex-col justify-end p-3.5 bg-gradient-to-t from-black/90 via-black/55 to-black/15 text-white"
      >
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{
            opacity: isHover ? 1 : 0,
            y: isHover ? 0 : 14,
          }}
          transition={{ duration: 0.2 }}
          className="space-y-1"
        >
          <p className="text-sm font-semibold leading-snug truncate">
            {item.title}
          </p>

          <div className="flex items-center gap-3 text-[11px] text-white/90">
            <span className="inline-flex items-center gap-1 font-medium text-amber-300">
              <Star size={11} className="fill-amber-300 text-amber-300" />
              {item.rating}
            </span>
            <span>{item.duration}</span>
            <span>{item.year}</span>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-white/80">
            <span className="truncate">{item.genres}</span>
            <span className="px-1 py-[1px] text-[9px] font-bold tracking-wider uppercase rounded-[3px] bg-emerald-500/20 text-emerald-300 border border-emerald-400/50">
              {item.quality}
            </span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  )
}
const Best = (_props: Props) => {
  // Movies state
  const [movies, setMovies] = useState<DiscoverCardItem[]>([])
  const [movieLoading, setMovieLoading] = useState(true)
  const [moviePage, setMoviePage] = useState(1)
  const [movieTotalPages, setMovieTotalPages] = useState(10)

  // TV Shows state
  const [tvShows, setTvShows] = useState<DiscoverCardItem[]>([])
  const [tvLoading, setTvLoading] = useState(true)
  const [tvPage, setTvPage] = useState(1)
  const [tvTotalPages, setTvTotalPages] = useState(10)

  useEffect(() => {
    let active = true

    const loadMovies = async () => {
      setMovieLoading(true)
      try {
        const res = await fetchDiscoverMovies(moviePage)
        if (active) {
          setMovies(res.items)
          setMovieTotalPages(res.totalPages)
        }
      } catch (err) {
        console.error('Failed to fetch discover/movie:', err)
      } finally {
        if (active) setMovieLoading(false)
      }
    }

    loadMovies()
    return () => {
      active = false
    }
  }, [moviePage])

  useEffect(() => {
    let active = true

    const loadTv = async () => {
      setTvLoading(true)
      try {
        const res = await fetchDiscoverTvShows(tvPage)
        if (active) {
          setTvShows(res.items)
          setTvTotalPages(res.totalPages)
        }
      } catch (err) {
        console.error('Failed to fetch discover/tv:', err)
      } finally {
        if (active) setTvLoading(false)
      }
    }

    loadTv()
    return () => {
      active = false
    }
  }, [tvPage])

  return (
   <section className="relative w-full px-6 md:px-14 pt-6 pb-14 overflow-hidden transition-colors duration-300 space-y-12 bg-transparent text-slate-900 dark:text-white">
      {/* 1. FEATURED MOVIES */}
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <h2 className="text-xs md:text-sm font-semibold tracking-[0.2em] uppercase text-slate-800 dark:text-white/85">
              Best 2026 movies
            </h2>
            <span className="text-[11px] font-medium text-slate-500 dark:text-white/50">
              Page {moviePage}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMoviePage((prev) => Math.max(1, prev - 1))}
              disabled={moviePage <= 1 || movieLoading}
              aria-label="Previous movie page"
              className="
                p-1 rounded transition
                text-slate-700 hover:text-slate-950 hover:bg-black/5 disabled:opacity-30 disabled:pointer-events-none
                dark:text-white/75 dark:hover:text-white dark:hover:bg-white/10
              "
            >
              <ChevronLeft size={18} />
            </button>

            <button
              type="button"
              onClick={() =>
                setMoviePage((prev) => (prev < movieTotalPages ? prev + 1 : prev))
              }
              disabled={moviePage >= movieTotalPages || movieLoading}
              aria-label="Next movie page"
              className="
                p-1 rounded transition
                text-slate-700 hover:text-slate-950 hover:bg-black/5 disabled:opacity-30 disabled:pointer-events-none
                dark:text-white/75 dark:hover:text-white dark:hover:bg-white/10
              "
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {movieLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="h-[200px] w-full max-w-[400px] mx-auto rounded-md bg-slate-300/80 dark:bg-white/10 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {movies.map((item) => (
              <MediaHoverCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>

      {/* 2. FEATURED TV SHOWS */}
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <h2 className="text-xs md:text-sm font-semibold tracking-[0.2em] uppercase text-slate-800 dark:text-white/85">
              Best 2026 TV SHOWS
            </h2>
            <span className="text-[11px] font-medium text-slate-500 dark:text-white/50">
              Page {tvPage}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTvPage((prev) => Math.max(1, prev - 1))}
              disabled={tvPage <= 1 || tvLoading}
              aria-label="Previous TV page"
              className="
                p-1 rounded transition
                text-slate-700 hover:text-slate-950 hover:bg-black/5 disabled:opacity-30 disabled:pointer-events-none
                dark:text-white/75 dark:hover:text-white dark:hover:bg-white/10
              "
            >
              <ChevronLeft size={18} />
            </button>

            <button
              type="button"
              onClick={() =>
                setTvPage((prev) => (prev < tvTotalPages ? prev + 1 : prev))
              }
              disabled={tvPage >= tvTotalPages || tvLoading}
              aria-label="Next TV page"
              className="
                p-1 rounded transition
                text-slate-700 hover:text-slate-950 hover:bg-black/5 disabled:opacity-30 disabled:pointer-events-none
                dark:text-white/75 dark:hover:text-white dark:hover:bg-white/10
              "
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {tvLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="h-[200px] w-full max-w-[400px] mx-auto rounded-md bg-slate-300/80 dark:bg-white/10 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {tvShows.map((item) => (
              <MediaHoverCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </section>
  
  
  )
  
}

export default Best