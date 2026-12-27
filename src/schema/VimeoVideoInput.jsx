import {Card, Flex, Spinner, Stack, Text} from '@sanity/ui'
import {lazy, Suspense, useEffect, useState} from 'react'
import {useClient} from 'sanity'
import {useTranslation} from 'sanity/i18n'

import {vimeoSyncLocaleNamespace} from '../i18n'
import {VideoMetadata} from './components/VideoMetadata'
import {VideoThumbnail} from './components/VideoThumbnail'

const VideoPlayer = lazy(() => import('./components/VideoPlayer'))

/**
 * Custom input component for the `vimeo.video` schema type.
 * Resolves the referenced vimeo document and displays its thumbnail and
 * metadata. The player (media-chrome and hls.js) only loads on play.
 */
export default function VimeoVideoInput(props) {
  const {value, renderDefault} = props
  const ref = value?._ref
  const client = useClient({apiVersion: '2025-02-07'})
  const {t} = useTranslation(vimeoSyncLocaleNamespace)
  // Result is tagged with the ref it was fetched for, so loading and stale
  // results can be derived during render instead of set inside the effect.
  const [result, setResult] = useState({ref: null, video: null, error: null})
  const [playingRef, setPlayingRef] = useState(null)

  // Fetch the referenced vimeo document
  useEffect(() => {
    if (!ref) return undefined
    let cancelled = false
    client
      .fetch(
        `*[_id == $id][0]{
          name,
          link,
          duration,
          width,
          height,
          "thumbnail": coalesce(pictures[width >= 640][0].link, pictures[2].link),
          "hls": srcset[quality == "hls"][0].link,
          "mp4": srcset[quality != "hls"] | order(width desc)[0].link
        }`,
        {id: ref},
      )
      .then((doc) => {
        if (!cancelled) setResult({ref, video: doc, error: null})
        return doc
      })
      .catch((err) => {
        if (!cancelled) setResult({ref, video: null, error: err.message})
      })
    return () => {
      cancelled = true
    }
  }, [ref, client])

  const isCurrent = Boolean(ref) && result.ref === ref
  const loading = Boolean(ref) && !isCurrent
  const video = isCurrent ? result.video : null
  const error = isCurrent ? result.error : null

  return (
    <Stack gap={3}>
      {renderDefault(props)}

      {loading && (
        <Card border padding={4} radius={2} tone="transparent">
          <Flex align="center" justify="center" gap={3}>
            <Spinner />
            <Text size={1} muted>
              {t('video-input.loading')}
            </Text>
          </Flex>
        </Card>
      )}

      {error && (
        <Card border padding={3} radius={2} tone="critical">
          <Text size={1}>{t('video-input.error', {message: error})}</Text>
        </Card>
      )}

      {video && !loading && (
        <Card border radius={2} overflow="hidden" tone="transparent">
          {video.hls || video.mp4 ? (
            playingRef === ref ? (
              <Suspense fallback={<VideoThumbnail video={video} />}>
                <VideoPlayer video={video} />
              </Suspense>
            ) : (
              <VideoThumbnail video={video} onPlay={() => setPlayingRef(ref)} />
            )
          ) : video.thumbnail ? (
            <VideoThumbnail video={video} />
          ) : null}

          <VideoMetadata video={video} />
        </Card>
      )}
    </Stack>
  )
}
