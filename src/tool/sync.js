import {addKeys, vimeoRequest} from '../helpers.js'
import {addThumbnailKeys, getExistingVideoThumbnails} from '../schema/AnimatedThumbnails/utils.js'

// Drafts and release versions are separate documents: always read them explicitly
const RAW = {perspective: 'raw'}

// Keep concurrency below Vimeo's ~5 req/sec budget so the adaptive
// backoff in vimeoFetch can absorb bursts without triggering 429s.
const VIDEO_BATCH_SIZE = 5
const DELETE_BATCH_SIZE = 100

const documentId = (video) => `vimeo-${video.uri.split('/').pop()}`

/** `drafts.vimeo-1` and `versions.<release>.vimeo-1` both belong to `vimeo-1`. */
const publishedId = (id) => id.split('.').pop()

function videosPath(folderId) {
  const params =
    'fields=uri,name,description,link,pictures,files,width,height,duration&per_page=100'
  return folderId
    ? `/me/projects/${folderId}/videos?${params}&include_subfolders=true`
    : `/me/videos?${params}`
}

/** Maps a Vimeo video to the fields this plugin owns, plus its animated thumbnails. */
async function loadVideo(video, {t, log}) {
  if (!video.files) {
    throw new Error(t('sync.error-missing-files'))
  }

  const thumbnails = await getExistingVideoThumbnails(video.uri, (message) => log('warn', message))

  return {
    id: documentId(video),
    fields: {
      aspectRatio: video.width / video.height,
      uri: video.uri,
      description: video.description || '',
      duration: video.duration,
      height: video.height,
      link: video.link,
      name: video.name,
      pictures: addKeys(video.pictures?.sizes || []),
      srcset: addKeys(video.files),
      width: video.width,
    },
    thumbnails: thumbnails && addThumbnailKeys(thumbnails),
  }
}

/**
 * Writes one page of videos in a single transaction. It patches rather than
 * replaces, so the fields editors manage (loop video, start time, duration)
 * survive. Drafts get the same Vimeo data, or publishing one would bring back
 * outdated links.
 */
async function saveVideos(client, videos) {
  if (videos.length === 0) return

  const drafts = new Set(
    await client.fetch(
      '*[_id in $ids]._id',
      {ids: videos.map(({id}) => `drafts.${id}`)},
      {...RAW, tag: 'vimeo-sync.drafts'},
    ),
  )

  const transaction = client.transaction()
  for (const {id, fields, thumbnails} of videos) {
    transaction.createIfNotExists({_id: id, _type: 'vimeo'})
    for (const target of [id, `drafts.${id}`]) {
      if (target !== id && !drafts.has(target)) continue
      transaction.patch(target, {set: fields})
      if (thumbnails) {
        const {start_time: startTime, duration} = thumbnails[0].sizes[0] || {}
        transaction.patch(target, {setIfMissing: {animatedThumbnails: {}}})
        transaction.patch(target, {
          set: {'animatedThumbnails.thumbnails': thumbnails},
          setIfMissing: {
            'animatedThumbnails.startTime': startTime,
            'animatedThumbnails.duration': duration,
          },
        })
      }
    }
  }
  await transaction.commit()
}

/**
 * Deletes the documents of videos that are no longer on Vimeo.
 * Returns those that had to stay because other documents reference them.
 */
async function deleteStaleVideos(client, validIds, {t, log}) {
  // An empty answer is more likely a wrong token or folder than an emptied account
  if (validIds.size === 0) {
    log('warn', t('sync.warn-nothing-found'))
    return []
  }

  const documents = await client.fetch('*[_type == "vimeo"]{_id, name}', {}, RAW)
  const stale = documents.filter(({_id}) => !validIds.has(publishedId(_id)))
  if (stale.length === 0) return []

  log('log', t('sync.log-removing', {count: stale.length}))

  // Transactions are atomic, so a single referenced document would fail
  // the whole batch. Find referenced documents up front and skip them.
  const referencedIds = new Set(
    await client.fetch(
      '*[_id in $ids && count(*[references(^._id)]) > 0]._id',
      {ids: [...new Set(stale.map(({_id}) => publishedId(_id)))]},
      RAW,
    ),
  )
  const kept = stale.filter(({_id}) => referencedIds.has(_id))
  const deletable = stale.filter(({_id}) => !referencedIds.has(publishedId(_id)))

  let deleted = 0
  for (let i = 0; i < deletable.length; i += DELETE_BATCH_SIZE) {
    const batch = deletable.slice(i, i + DELETE_BATCH_SIZE)
    try {
      const transaction = client.transaction()
      batch.forEach(({_id}) => transaction.delete(_id))
      await transaction.commit()
      deleted += batch.length
    } catch (batchError) {
      // Fall back to individual deletion so one bad document doesn't block the rest
      log('warn', t('sync.warn-batch-delete', {message: batchError.message}))
      for (const document of batch) {
        try {
          await client.delete(document._id)
          deleted++
        } catch (e) {
          log('error', t('sync.error-delete', {id: document._id, message: e.message}))
          kept.push(document)
        }
      }
    }
  }

  log('log', t('sync.log-removed', {success: deleted, total: stale.length}))
  return kept
}

/**
 * Imports the Vimeo library page by page. A full sync also updates existing
 * documents and deletes those whose video is gone; `newOnly` does neither.
 *
 * @returns {Promise<{count: number, kept: {_id: string, name?: string}[]}>}
 *   Videos written, and stale documents that could not be deleted
 */
export async function syncVimeo({client, folderId, newOnly, t, log, onProgress}) {
  const context = {t, log}
  const existingIds = new Set(newOnly ? await client.fetch('*[_type == "vimeo"]._id', {}, RAW) : [])
  const seenIds = new Set()
  let count = 0
  let done = 0
  let path = videosPath(folderId)

  while (path) {
    const page = await vimeoRequest(path, {}, (message) => log('warn', message))
    if (seenIds.size === 0) log('log', t('sync.log-total', {count: page.total}))

    page.data.forEach((video) => seenIds.add(documentId(video)))
    const videos = page.data.filter((video) => !existingIds.has(documentId(video)))
    done += page.data.length - videos.length
    onProgress(done, page.total)

    const loaded = []
    for (let i = 0; i < videos.length; i += VIDEO_BATCH_SIZE) {
      const batch = videos.slice(i, i + VIDEO_BATCH_SIZE)
      loaded.push(...(await Promise.all(batch.map((video) => loadVideo(video, context)))))
      done += batch.length
      onProgress(done, page.total)
    }

    await saveVideos(client, loaded)
    count += loaded.length
    path = page.paging.next
  }

  return {count, kept: newOnly ? [] : await deleteStaleVideos(client, seenIds, context)}
}
