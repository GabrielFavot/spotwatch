import { z } from 'zod'
import { getTracks, getTotal } from '~/server/utils/redis'

const querySchema = z.object({
  offset: z.coerce.number().int().min(0).default(0),
  limit: z.coerce.number().int().min(1).max(100).default(50),
})

// The route cache is keyed on the full URL (query string included), so every
// page or arbitrary ?x= variant would otherwise trigger its own Spotify call.
// The scheduled task keeps history up to date; this only adds freshness, at
// most once per interval across all requests.
const REFRESH_INTERVAL_MS = 60_000
let lastRefreshAt = 0

export default defineEventHandler(async (event) => {
  const query = await getValidatedQuery(event, querySchema.parse)

  if (Date.now() - lastRefreshAt >= REFRESH_INTERVAL_MS) {
    lastRefreshAt = Date.now()
    await runTask('history:refresh')
  }

  const [items, total] = await Promise.all([
    getTracks(query.offset, query.limit),
    getTotal(),
  ])

  return {
    items,
    total,
    offset: query.offset,
    limit: query.limit,
    hasMore: query.offset + items.length < total,
  }
})
