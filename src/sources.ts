import type { Source } from './types'

export const SOURCES: readonly Source[] = [
  {
    id: 'vidfast',
    name: 'VidFast',
    badge: '4K',
    movie: (id) => `https://player.vidfast.vc/movie/${id}`,
    tv: (id, s, e) => `https://player.vidfast.vc/tv/${id}/${s}/${e}`,
  },
  {
    id: 'videasy',
    name: 'Videasy',
    badge: '4K',
    movie: (id) => `https://player.videasy.ws/embed/movie/${id}`,
    tv: (id, s, e) => `https://player.videasy.ws/embed/tv/${id}/${s}/${e}`,
  },
  {
    id: 'vidsrc',
    name: 'VidSrc',
    badge: '1080p',
    movie: (id) => `https://vsembed.ru/embed/movie?tmdb=${id}`,
    tv: (id, s, e) => `https://vsembed.ru/embed/tv?tmdb=${id}&season=${s}&episode=${e}`,
  },
  {
    id: 'vidlink',
    name: 'VidLink',
    badge: '1080p',
    movie: (id) => `https://vidlink.pro/movie/${id}`,
    tv: (id, s, e) => `https://vidlink.pro/tv/${id}/${s}/${e}`,
  },
  {
    id: 'multiembed',
    name: 'MultiEmbed',
    badge: '1080p',
    movie: (id) => `https://multiembed.mov/?video_id=${id}&tmdb=1`,
    tv: (id, s, e) => `https://multiembed.mov/?video_id=${id}&tmdb=1&s=${s}&e=${e}`,
  },
]

export const DEFAULT_SOURCE = 'vidfast'
