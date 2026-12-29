import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { fetchPortfolioBootstrap } from '../lib/api'
import {
  SEED_SETTINGS,
  SEED_MEDIA_ITEMS,
  SEED_PR_WINS,
  SEED_FAQS,
} from '../data/seed'

const PortfolioContext = createContext(null)

export function PortfolioProvider({ children }) {
  const [settings, setSettings] = useState(SEED_SETTINGS)
  const [mediaItems, setMediaItems] = useState(SEED_MEDIA_ITEMS)
  const [prWins, setPrWins] = useState(SEED_PR_WINS)
  const [faqs, setFaqs] = useState(SEED_FAQS)
  const [dataSource, setDataSource] = useState('seed')
  const [loading, setLoading] = useState(true)

  // Global lightbox & video modal state
  const [lightboxItem, setLightboxItem] = useState(null)
  const [videoItem, setVideoItem] = useState(null)

  const refresh = useCallback(async () => {
    try {
      const payload = await fetchPortfolioBootstrap()
      setSettings(payload.settings)
      setMediaItems(payload.mediaItems)
      setPrWins(payload.prWins)
      setFaqs(payload.faqs)
      setDataSource(payload.source)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const getMediaBySlug = useCallback(
    (slug) => mediaItems.find((item) => item.slug === slug) || null,
    [mediaItems]
  )

  const getMediaByCategory = useCallback(
    (category) =>
      mediaItems
        .filter((item) => item.category === category)
        .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)),
    [mediaItems]
  )

  const openLightbox = useCallback((item) => {
    if (!item || !item.media_url) return
    setLightboxItem(item)
  }, [])

  const openVideo = useCallback((item) => {
    if (!item) return
    setVideoItem(item)
  }, [])

  return (
    <PortfolioContext.Provider
      value={{
        settings,
        mediaItems,
        prWins,
        faqs,
        dataSource,
        loading,
        refresh,
        getMediaBySlug,
        getMediaByCategory,
        lightboxItem,
        setLightboxItem,
        openLightbox,
        videoItem,
        setVideoItem,
        openVideo,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  )
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext)
  if (!ctx) {
    throw new Error('usePortfolio must be used inside PortfolioProvider')
  }
  return ctx
}
