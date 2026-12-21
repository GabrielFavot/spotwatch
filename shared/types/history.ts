export interface SlimTrack {
  id: string
  name: string
  artist: string
  album: string
  album_id: string | null
  label: string | null
  image_url: string
  spotify_url: string
  preview_url: string | null
  played_at: string
}
