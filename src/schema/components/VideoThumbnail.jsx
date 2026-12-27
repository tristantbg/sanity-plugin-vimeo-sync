import {PlayIcon} from '@sanity/icons/Play'
import {useTranslation} from 'sanity/i18n'

import {vimeoSyncLocaleNamespace} from '../../i18n'

const fill = {width: '100%', height: '100%', display: 'block'}

/** Poster frame, with a play button over it when `onPlay` is given. */
export function VideoThumbnail({video, onPlay}) {
  const {t} = useTranslation(vimeoSyncLocaleNamespace)
  const name = video.name || t('video-input.thumbnail-alt')

  const image = video.thumbnail && (
    <img
      src={video.thumbnail}
      alt={onPlay ? '' : name}
      loading="lazy"
      decoding="async"
      style={{...fill, objectFit: 'contain'}}
    />
  )

  return (
    <div style={{position: 'relative', aspectRatio: '16 / 9', background: '#000'}}>
      {image}
      {onPlay && (
        <button
          type="button"
          onClick={onPlay}
          aria-label={t('video-input.play', {name})}
          style={{
            ...fill,
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: 0,
            background: 'transparent',
            color: '#fff',
            cursor: 'pointer',
            outlineOffset: -4,
          }}
        >
          <span
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 56,
              height: 56,
              borderRadius: '50%',
              background: 'rgba(0, 0, 0, 0.6)',
              fontSize: 32,
            }}
          >
            <PlayIcon />
          </span>
        </button>
      )}
    </div>
  )
}
