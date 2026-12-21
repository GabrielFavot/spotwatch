import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createDatabase } from 'db0';
import sqlite from 'db0/connectors/node-sqlite';

const db = createDatabase(sqlite({ name: ':memory:' }));
globalThis.useDatabase = () => db;
const { addTracks, getLatestPlayedAt, getTotal, getTracks } = await import('../server/history/database.ts');

const track = (i, playedAt) => ({
  id: `id-${i}`, name: `Song ${i}`, artist: `Artist ${i}`, album: `Album ${i}`,
  album_id: `album-${i}`, label: `Label ${i}`,
  image_url: `https://example.test/cover-${i}.jpg`, spotify_url: `https://example.test/track-${i}`,
  preview_url: null, played_at: playedAt,
});

test('empty history has no latest play', async () => {
  assert.equal(await getLatestPlayedAt(), null);
  assert.equal(await getTotal(), 0);
});

test('stores plays once and returns them newest first', async () => {
  const tracks = [
    track(0, '2026-11-05T10:00:00.000Z'),
    track(1, '2026-11-05T10:05:00.000Z'),
    track(2, '2026-11-05T10:10:00.000Z'),
    track(0, '2026-11-05T10:15:00.000Z'),
  ];

  assert.equal(await addTracks(tracks), 4);
  assert.equal(await addTracks(tracks), 0, 'replaying a refresh must not duplicate plays');
  assert.equal(await getTotal(), 4, 'the same track played twice is two plays');
  assert.equal(await getLatestPlayedAt(), Date.parse('2026-11-05T10:15:00.000Z'));
  assert.deepEqual(await getTracks(0, 2), [tracks[3], tracks[2]]);
  assert.deepEqual(await getTracks(2, 2), [tracks[1], tracks[0]]);
});
