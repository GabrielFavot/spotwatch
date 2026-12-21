let ready: Promise<unknown> | undefined

async function database() {
  const db = useDatabase()
  ready ??= db.exec(`
    CREATE TABLE IF NOT EXISTS plays (
      played_at BIGINT NOT NULL,
      track_id TEXT NOT NULL,
      name TEXT NOT NULL,
      artist TEXT NOT NULL,
      album TEXT NOT NULL,
      album_id TEXT,
      label TEXT,
      image_url TEXT NOT NULL,
      spotify_url TEXT NOT NULL,
      preview_url TEXT,
      PRIMARY KEY (played_at, track_id)
    );
    CREATE INDEX IF NOT EXISTS plays_track_id ON plays (track_id);
    CREATE INDEX IF NOT EXISTS plays_artist ON plays (artist);
    CREATE INDEX IF NOT EXISTS plays_label ON plays (label);
  `)
  await ready
  return db
}

export async function getLatestPlayedAt(): Promise<number | null> {
  const db = await database()
  const { rows = [] } = await db.sql`SELECT MAX(played_at) AS latest FROM plays`
  const latest = rows[0]?.latest
  return latest == null ? null : Number(latest)
}

export async function addTracks(tracks: SlimTrack[]): Promise<number> {
  const db = await database()
  let added = 0
  for (const t of tracks) {
    const { changes = 0 } = await db.sql`INSERT INTO plays (
        played_at, track_id, name, artist, album, album_id, label, image_url, spotify_url, preview_url
      )
      VALUES (
        ${Date.parse(t.played_at)}, ${t.id}, ${t.name}, ${t.artist}, ${t.album},
        ${t.album_id}, ${t.label}, ${t.image_url}, ${t.spotify_url}, ${t.preview_url}
      )
      ON CONFLICT DO NOTHING`
    added += changes
  }
  return added
}

export async function getTracks(offset: number, limit: number): Promise<SlimTrack[]> {
  const db = await database()
  const { rows = [] } = await db.sql`SELECT
      played_at, track_id, name, artist, album, album_id, label, image_url, spotify_url, preview_url
    FROM plays
    ORDER BY played_at DESC
    LIMIT ${limit} OFFSET ${offset}`
  return rows.map(r => ({
    id: String(r.track_id),
    name: String(r.name),
    artist: String(r.artist),
    album: String(r.album),
    album_id: r.album_id == null ? null : String(r.album_id),
    label: r.label == null ? null : String(r.label),
    image_url: String(r.image_url),
    spotify_url: String(r.spotify_url),
    preview_url: r.preview_url == null ? null : String(r.preview_url),
    played_at: new Date(Number(r.played_at)).toISOString(),
  }))
}

export async function getTotal(): Promise<number> {
  const db = await database()
  const { rows = [] } = await db.sql`SELECT COUNT(*) AS total FROM plays`
  return Number(rows[0]?.total ?? 0)
}
