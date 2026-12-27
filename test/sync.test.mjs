import assert from 'node:assert/strict'
import {afterEach, mock, test} from 'node:test'

import {parseRetryAfter, setPluginConfig} from '../src/helpers.js'
import {syncVimeo} from '../src/tool/sync.js'

setPluginConfig({accessToken: 'token'})
afterEach(() => mock.restoreAll())

const video = (id) => ({
  uri: `/videos/${id}`,
  name: `Video ${id}`,
  link: `https://vimeo.com/${id}`,
  duration: 12,
  width: 1920,
  height: 1080,
  files: [{link: 'https://example.com/a.mp4', quality: 'hd', width: 1920}],
  pictures: {sizes: [{link: 'https://example.com/a.jpg', width: 100, height: 75}]},
})

/** Serves `pages` of videos, and `thumbsets` keyed by video uri. Returns the requested paths. */
function mockVimeo(pages, thumbsets = {}) {
  const requests = []
  mock.method(globalThis, 'fetch', async (url) => {
    const {pathname, searchParams} = new URL(url)
    requests.push(pathname)
    if (pathname.endsWith('/animated_thumbsets')) {
      return Response.json({data: thumbsets[pathname.replace('/animated_thumbsets', '')] ?? []})
    }
    const page = Number(searchParams.get('page') ?? 1)
    return Response.json({
      total: pages.flat().length,
      data: pages[page - 1],
      paging: {next: page < pages.length ? `/me/videos?page=${page + 1}` : null},
    })
  })
  return requests
}

/** In-memory client covering the queries and mutations `syncVimeo` sends. */
function mockClient(documents, referenced = []) {
  const store = new Map(documents.map((doc) => [doc._id, {_type: 'vimeo', ...doc}]))
  const fetches = []
  const apply = (id, {set = {}, setIfMissing = {}}) => {
    const doc = store.get(id)
    assert.ok(doc, `patched a document that does not exist: ${id}`)
    const write = (path, value, onlyMissing) => {
      const keys = path.split('.')
      const last = keys.pop()
      const parent = keys.reduce((node, key) => node[key], doc)
      if (!onlyMissing || parent[last] === undefined) parent[last] = value
    }
    for (const [path, value] of Object.entries(setIfMissing)) write(path, value, true)
    for (const [path, value] of Object.entries(set)) write(path, value, false)
  }
  const client = {
    async fetch(query, {ids} = {}) {
      fetches.push(query)
      if (query.includes('references(')) return ids.filter((id) => referenced.includes(id))
      if (ids) return ids.filter((id) => store.has(id))
      return query.endsWith('._id') ? [...store.keys()] : [...store.values()]
    },
    transaction() {
      const operations = []
      const tx = {
        createIfNotExists: (doc) =>
          operations.push(() => store.has(doc._id) || store.set(doc._id, {...doc})) && tx,
        patch: (id, patch) => operations.push(() => apply(id, patch)) && tx,
        delete: (id) => operations.push(() => store.delete(id)) && tx,
        commit: async () => operations.forEach((run) => run()),
      }
      return tx
    },
  }
  return {client, store, fetches}
}

async function run(client, options = {}) {
  const logs = []
  const progress = []
  const result = await syncVimeo({
    client,
    t: (key) => key,
    log: (type, message) => logs.push(message),
    onProgress: (done, total) => progress.push(`${done}/${total}`),
    ...options,
  })
  return {...result, logs, progress}
}

test('full sync keeps drafts and editor fields, and refreshes both', async () => {
  mockVimeo([[video(1)]], {
    '/videos/1': [{uri: '/videos/1/animated_thumbsets/9', sizes: [{start_time: 3, duration: 5}]}],
  })
  const {client, store} = mockClient([
    {_id: 'vimeo-1', name: 'Old', animatedThumbnails: {loopVideo: {_ref: 'vimeo-2'}, duration: 2}},
    {_id: 'drafts.vimeo-1', name: 'Old', animatedThumbnails: {startTime: 8}},
  ])

  const {count, kept} = await run(client)

  assert.equal(count, 1)
  assert.deepEqual(kept, [])
  const published = store.get('vimeo-1')
  const draft = store.get('drafts.vimeo-1')
  assert.equal(published.name, 'Video 1')
  assert.equal(draft.name, 'Video 1')
  assert.deepEqual(published.animatedThumbnails.loopVideo, {_ref: 'vimeo-2'})
  assert.equal(published.animatedThumbnails.duration, 2)
  assert.equal(published.animatedThumbnails.startTime, 3)
  assert.equal(draft.animatedThumbnails.startTime, 8)
  assert.equal(draft.animatedThumbnails.thumbnails.length, 1)
})

test('full sync deletes stale documents, except referenced ones and their drafts', async () => {
  mockVimeo([[video(1)]])
  const {client, store} = mockClient(
    [{_id: 'vimeo-2'}, {_id: 'drafts.vimeo-2'}, {_id: 'vimeo-3'}, {_id: 'drafts.vimeo-3'}],
    ['vimeo-3'],
  )

  const {kept} = await run(client)

  assert.deepEqual(new Set(store.keys()), new Set(['vimeo-1', 'vimeo-3', 'drafts.vimeo-3']))
  assert.deepEqual(
    kept.map(({_id}) => _id),
    ['vimeo-3'],
  )
})

test('deletes nothing when Vimeo returns no videos', async () => {
  mockVimeo([[]])
  const {client, store} = mockClient([{_id: 'vimeo-1'}])

  const {logs} = await run(client)

  assert.ok(store.has('vimeo-1'))
  assert.ok(logs.includes('sync.warn-nothing-found'))
})

test('a failed request deletes nothing and reports the message from Vimeo', async () => {
  mock.method(globalThis, 'fetch', async () =>
    Response.json({error: 'Invalid token'}, {status: 401}),
  )
  const {client, store} = mockClient([{_id: 'vimeo-1'}])

  await assert.rejects(run(client), /Invalid token/)
  assert.ok(store.has('vimeo-1'))
})

test('new only skips and keeps existing documents, and still reaches 100%', async () => {
  const requests = mockVimeo([[video(1), video(2)], [video(3)]])
  const {client, store} = mockClient([{_id: 'vimeo-1', name: 'Old'}, {_id: 'vimeo-9'}])

  const {count, progress} = await run(client, {newOnly: true})

  assert.equal(count, 2)
  assert.equal(store.get('vimeo-1').name, 'Old')
  assert.ok(store.has('vimeo-9'))
  assert.equal(progress.at(-1), '3/3')
  assert.ok(!requests.includes('/videos/1/animated_thumbsets'))
})

test('requests each page once and queries Sanity once per page, not per video', async () => {
  const requests = mockVimeo([
    Array.from({length: 100}, (_, i) => video(i + 1)),
    Array.from({length: 50}, (_, i) => video(i + 101)),
  ])
  const {client, fetches} = mockClient([])

  await run(client)

  assert.equal(requests.filter((path) => path === '/me/videos').length, 2)
  assert.equal(fetches.length, 3) // drafts for each page, then the stale check
})

test('reads rate-limit headers given in seconds or as a date', () => {
  assert.equal(parseRetryAfter('30'), 30_000)
  const inTenSeconds = new Date(Date.now() + 10_000).toISOString()
  assert.ok(Math.abs(parseRetryAfter(inTenSeconds) - 10_000) < 1000)
  assert.equal(parseRetryAfter(null), null)
})
