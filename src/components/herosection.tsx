import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Navigation, Autoplay, EffectFade } from 'swiper/modules'
import type { Swiper as SwiperType } from 'swiper/types'
import {
  ChevronLeft,
  ChevronRight,
  Menu,
  User,
  Search,
  ArrowUpRight,
  Info,
  Heart,
  Send,
} from 'lucide-react'

import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/effect-fade'
import { ModeToggle } from './mode-toggle'
import { ActiveTabSchema, type ActiveTab, type MovieItem } from '@/schemas/media.schema'
import { fetchTrendingMovies } from '@/services/tmdb.service'

type Props = {}

const CarPage = (_props: Props) => {
  const swiperRef = useRef<SwiperType | null>(null)
  const [datas, setDatas] = useState<MovieItem[]>([])
  const [loading, setLoading] = useState(true)
  const [activeIndex, setActiveIndex] = useState(0)
  const [activeTab, setActiveTab] = useState<ActiveTab>('MOVIES')
  const [likedIds, setLikedIds] = useState<number[]>([])

  useEffect(() => {
    let isMounted = true

    const loadData = async () => {
      setLoading(true)
      setActiveIndex(0)
      try {
        const mediaType = activeTab === 'MOVIES' ? 'movie' : 'tv'
        const list = await fetchTrendingMovies(mediaType)
        if (isMounted) {
          setDatas(list)
          swiperRef.current?.slideToLoop(0, 0)
        }
      } catch (error) {
        console.error('Failed to fetch TMDB trending:', error)
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadData()

    return () => {
      isMounted = false
    }
  }, [activeTab])

  const currentMovie = datas[activeIndex] || datas[0]

  const toggleLike = (id: number) => {
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const {scrollY}=useScroll()
  const logoOpacity=useTransform(scrollY,[0,180],[1,0])
  const logoY=useTransform(scrollY,[0,180],[0,-24])

  return (
    <div className="relative w-dvw h-dvh overflow-hidden bg-[#e5e9ef] dark:bg-[#090d14] text-white select-none transition-colors duration-300">
      {/* Top Navbar */}
      <header className="absolute top-0 left-0 w-full z-40 flex items-center fixed justify-between px-6 md:px-14 py-6 bg-gradient-to-b from-black/75 via-black/30 to-transparent">
        <div className="flex items-center gap-5 text-white/75">
          <button className="hover:text-white transition">
            <Menu size={20} />
          </button>
          <button className="hover:text-white transition text-sm font-bold">
            𝕏
          </button>
          <a
            href="#reddit"
            aria-label="Reddit"
            className="hover:text-white transition"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-[18px] h-[18px] fill-current"
              aria-hidden="true"
            >
              <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10zm6.67-10.81a1.52 1.52 0 0 1 .43 1.05c0 .84-.68 1.52-1.52 1.52-.23 0-.45-.05-.65-.14-.98 1.59-2.83 2.66-4.92 2.71-2.09-.05-3.94-1.12-4.92-2.71-.2.09-.42.14-.65.14-.84 0-1.52-.68-1.52-1.52 0-.41.16-.78.43-1.05-.03-.2-.05-.4-.05-.61 0-1.76 1.88-3.19 4.2-3.19 1.07 0 2.04.31 2.78.82l.74-3.48a.4.4 0 0 1 .48-.31l2.46.52a1.25 1.25 0 1 1-.17.79l-2.07-.44-.63 2.97c1.99.18 3.6 1.48 3.6 3.09 0 .21-.02.41-.05.61zM9.25 11.5a1.15 1.15 0 1 0 0 2.3 1.15 1.15 0 0 0 0-2.3zm5.5 0a1.15 1.15 0 1 0 0 2.3 1.15 1.15 0 0 0 0-2.3zm-5.22 3.92a.4.4 0 0 0-.56.57c.67.67 1.73 1.01 3.03 1.01 1.3 0 2.36-.34 3.03-1.01a.4.4 0 0 0-.56-.57c-.52.52-1.36.78-2.47.78s-1.95-.26-2.47-.78z" />
            </svg>
          </a>
          <button className="hover:text-white transition">
            <Send size={17} />
          </button>
        </div>

        <motion.div 
        style={{opacity: logoOpacity, y: logoY}}
        className="text-xl md:text-3xl font-serif tracking-[0.28em] font-medium text-white">
          ONLYFLIX
        </motion.div>

        <div className="flex items-center gap-5 text-white/75">
          <button className="hover:text-white transition">
            <User size={19} />
          </button>
          <button className="hover:text-white transition">
            <Search size={19} />
          </button>
          <ModeToggle />
        </div>
      </header>

      {loading || !currentMovie ? (
        <div className="flex items-center justify-center w-full h-full text-sm tracking-[0.25em] uppercase text-white/70">
          Loading {activeTab}...
        </div>
      ) : (
        <Swiper
          key={activeTab}
          modules={[Navigation, Autoplay, EffectFade]}
          effect="fade"
          spaceBetween={0}
          slidesPerView={1}
          navigation={{
            prevEl: '.prev',
            nextEl: '.next',
          }}
          autoplay={{
            delay: 5000,
            disableOnInteraction: false,
          }}
          loop={datas.length > 1}
          onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
          onSwiper={(swiper) => {
            swiperRef.current = swiper
          }}
          className="relative w-dvw h-dvh group"
        >
          {datas.map((item) => (
            <SwiperSlide key={item.id}>
              <SlideCard image={item.backdrop} />
            </SwiperSlide>
          ))}

          {/* Hero Movie Information (Left Side) */}
          <div className="absolute inset-0 z-30 flex flex-col justify-center px-10 md:px-24 pb-28 pointer-events-none">
            <div className="max-w-2xl pointer-events-auto">
              <h1 className="text-2xl sm:text-4xl md:text-5xl font-serif font-bold tracking-[0.15em] uppercase text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]">
                {currentMovie.title}
              </h1>

              {currentMovie.subtitle && (
                <p className="text-xs sm:text-sm md:text-lg font-serif tracking-[0.25em] uppercase text-amber-200/90 mt-1.5 drop-shadow">
                  {currentMovie.subtitle}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3.5 mt-5 text-xs md:text-sm text-gray-200">
                <div className="size-9 rounded-full border-2 border-lime-400 flex items-center justify-center font-bold text-white text-xs bg-black/50 shadow">
                  {currentMovie.rating}
                </div>
                <span>{currentMovie.year}</span>
                <span className="text-white/40">•</span>
                <span>{currentMovie.duration}</span>
                <span className="text-white/40">•</span>
                <span className="text-gray-100">{currentMovie.genres}</span>
              </div>

              <div className="flex items-center gap-5 mt-6">
                <button className="flex items-center gap-2 text-sm md:text-base font-medium text-white hover:text-cyan-300 transition group">
                  <span>Start watching</span>
                  <ArrowUpRight
                    size={17}
                    className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </button>

                <button
                  title="Details"
                  className="p-1.5 rounded-full text-white/75 hover:text-white hover:bg-white/10 transition"
                >
                  <Info size={18} />
                </button>

                <button
                  onClick={() => toggleLike(currentMovie.id)}
                  title="Favorite"
                  className="p-1.5 rounded-full text-white/75 hover:text-rose-500 hover:bg-white/10 transition"
                >
                  <Heart
                    size={18}
                    className={
                      likedIds.includes(currentMovie.id)
                        ? 'fill-rose-500 text-rose-500'
                        : ''
                    }
                  />
                </button>

                {currentMovie.quality && (
                  <span className="px-1.5 py-0.5 text-[10px] font-semibold tracking-wider border border-amber-500/70 text-amber-300 rounded bg-black/40">
                    {currentMovie.quality}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Navigation Arrows */}
          <div className="absolute z-40 flex justify-between items-center px-4 md:px-10 left-0 top-0 w-full h-full pointer-events-none opacity-0 group-hover:opacity-100">
            <button className="prev pointer-events-auto p-2 rounded-full hover:bg-white/10 transition">
              <ChevronLeft size={32} className="text-white/60 hover:text-white" />
            </button>
            <button className="next pointer-events-auto p-2 rounded-full hover:bg-white/10 transition">
              <ChevronRight size={32} className="text-white/60 hover:text-white" />
            </button>
          </div>

          {/* Bottom Custom Thumbnail Pagination & Tabs */}
          <div className="custom-pagination absolute z-40 flex flex-col items-center gap-4 bottom-6 left-0 w-full px-4">
            <div className="flex gap-x-3 items-center justify-center py-2 overflow-x-auto max-w-full">
              {datas.map((item, idx) => {
                const isActive = activeIndex === idx
                return (
                  <div
                    key={item.id}
                    className={`h-[95px] w-[64px] md:h-[108px] md:w-[74px] relative rounded-md overflow-hidden cursor-pointer transition-all duration-300 shrink-0 ${
                      isActive
                        ? 'border-2 border-cyan-400 scale-110 shadow-[0_0_15px_rgba(34,211,238,0.45)] z-10'
                        : 'opacity-75 hover:opacity-100'
                    }`}
                    onClick={() => swiperRef.current?.slideToLoop(idx)}
                  >
                    {!isActive && (
                      <div className="absolute z-20 top-0 w-full h-full left-0 bg-black/35 hover:bg-transparent transition" />
                    )}
                    <img
                      src={item.poster}
                      className="size-full object-cover"
                      alt=""
                    />
                  </div>
                )
              })}
            </div>

            {/* MOVIES / TV SHOWS Tabs */}
            <div className="flex items-center gap-6 text-[11px] tracking-[0.2em] font-semibold">
              {ActiveTabSchema.options.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-1 transition drop-shadow ${
                    activeTab === tab
                      ? 'text-slate-900 border-b-2 border-slate-900 dark:text-white dark:border-white'
                      : 'text-slate-900/65 hover:text-slate-950 dark:text-white/60 dark:hover:text-white'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </Swiper>
      )}
    </div>
  )
}

const SlideCard = ({ image }: { image: string }) => {
  return (
    <div className="relative w-dvw h-dvh">
      <img
        src={image}
        alt=""
        className="size-full object-cover object-center"
      />
      {/* Left dark vignette for text readability */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/35 to-transparent" />

      {/* Bottom soft mist/fade into the next section (matches screenshot) */}
      <div
        className="
          absolute inset-x-0 bottom-0 h-56 md:h-64 transition-colors duration-300
          bg-gradient-to-t from-[#e5e9ef] via-[#e5e9ef]/60 to-transparent
          dark:from-[#090d14] dark:via-[#090d14]/70 dark:to-transparent
        "
      />
    </div>
  )
}

export default CarPage