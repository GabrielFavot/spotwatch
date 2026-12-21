import * as database from '~~/server/history/database'
import * as redis from '~~/server/history/redis'

const drivers = { database, redis }

function driver() {
  const { historyDriver } = useRuntimeConfig()
  if (!(historyDriver in drivers)) {
    throw new Error(`Unknown history driver: ${historyDriver}`)
  }
  return drivers[historyDriver as keyof typeof drivers]
}

export const getLatestPlayedAt = () => driver().getLatestPlayedAt()
export const addTracks = (tracks: SlimTrack[]) => driver().addTracks(tracks)
export const getTracks = (offset: number, limit: number) => driver().getTracks(offset, limit)
export const getTotal = () => driver().getTotal()
