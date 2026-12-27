import {vimeoRequest} from '../../helpers.js'

// You can find more info here:
// https://developer.vimeo.com/api/reference/videos/3.4.8#create_animated_thumbset
// Please note that you can't create more than four sets of animated thumbnails for the same video.

export const getExistingVideoThumbnails = async (uri, onRetry) => {
  if (!uri) return null

  // Vimeo grants a higher rate limit to requests that filter their fields
  const body = await vimeoRequest(
    `${uri}/animated_thumbsets?fields=uri,status,clip_uri,created_on,sizes`,
    {},
    onRetry,
  )
  return body.data?.length ? body.data : null
}

export const deleteExistingVideoThumbnails = async (thumb) => {
  if (!thumb?.uri) {
    throw new Error('No thumbset URI provided')
  }
  await vimeoRequest(thumb.uri, {method: 'DELETE'})
}

export const createSetOfAnimatedThumbnails = (uri, startTime, duration) =>
  vimeoRequest(`${uri}/animated_thumbsets`, {
    method: 'POST',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      start_time: startTime,
      duration,
    }),
  })

/** Adds the `_key`s Sanity needs to the thumbnail sets returned by Vimeo. */
export const addThumbnailKeys = (items) =>
  items.map((item, idx) => ({
    ...item,
    _key: `thumb-${(item.uri || item.clip_uri || `${idx}`).replace(/\W+/g, '-')}`,
    sizes: (item.sizes || []).map((size, sidx) => ({
      ...size,
      _key: `size-${size.width || sidx}`,
    })),
  }))
