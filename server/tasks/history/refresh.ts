import type { RecentlyPlayedTracksPage } from '@spotify/web-api-ts-sdk'

export default defineTask({
  meta: {
    name: 'history:refresh',
    description: 'Loads history of played songs into the history storage',
  },
  async run() {
    const spotify = await useSpotify()

    const latestScore = await getLatestPlayedAt()
    const queryRange = latestScore
      ? { timestamp: latestScore, type: 'after' as const }
      : { timestamp: Date.now(), type: 'before' as const }

    const response = await spotify.player.getRecentlyPlayedTracks(50, queryRange)
    const labelByAlbumId = await fetchLabels(spotify, response.items)
    const slimTracks = response.items.map(item => toSlimTrack(item, labelByAlbumId))
    const added = await addTracks(slimTracks)

    return { result: { fetched: response.items.length, added } }
  },
})

async function fetchLabels(spotify: Awaited<ReturnType<typeof useSpotify>>, items: RecentlyPlayedTracksPage['items']) {
  const albumIds = [...new Set(items.map(item => item.track.album.id).filter(Boolean))]
  const labelByAlbumId = new Map<string, string>()

  for (let i = 0; i < albumIds.length; i += 20) {
    const albums = await spotify.albums.get(albumIds.slice(i, i + 20))
    albums.forEach(album => album?.label && labelByAlbumId.set(album.id, album.label))
  }

  return labelByAlbumId
}

function toSlimTrack(item: RecentlyPlayedTracksPage['items'][number], labelByAlbumId: Map<string, string>): SlimTrack {
  const track = item.track
  return {
    id: track.id,
    name: track.name,
    artist: track.artists[0]?.name ?? '',
    album: track.album.name,
    album_id: track.album.id ?? null,
    label: labelByAlbumId.get(track.album.id) ?? null,
    image_url: track.album.images[0]?.url ?? '',
    spotify_url: track.external_urls.spotify,
    preview_url: track.preview_url ?? null,
    played_at: item.played_at,
  }
}
