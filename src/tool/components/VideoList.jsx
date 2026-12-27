import {DocumentVideoIcon} from '@sanity/icons/DocumentVideo'
import {SearchIcon} from '@sanity/icons/Search'
import {Box, Card, Flex, Spinner, Stack, Text, TextInput} from '@sanity/ui'
import {memo, useEffect, useMemo, useState} from 'react'
import {DefaultPreview, useDocumentStore} from 'sanity'
import {useTranslation} from 'sanity/i18n'
import {IntentLink} from 'sanity/router'

import {vimeoSyncLocaleNamespace} from '../../i18n'

// Fetch only what a row shows: whole documents weigh several kB each and are
// fetched again after every change. `listen` ignores ordering and projections.
const LIST_QUERY = {
  fetch: `*[_type == "vimeo" && !(_id in path("drafts.**")) && !(_id in path("versions.**"))]
    | order(lower(name) asc) {_id, name, link, "thumbnail": pictures[0].link}`,
  listen: '*[_type == "vimeo"]',
}

/** Memoised: progress updates during a sync would otherwise re-render every row. */
export const VideoList = memo(function VideoList() {
  const {t} = useTranslation(vimeoSyncLocaleNamespace)
  const documentStore = useDocumentStore()

  const [vimeoDocs, setVimeoDocs] = useState(null)
  const [loadError, setLoadError] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    const subscription = documentStore.listenQuery(LIST_QUERY, {}, {}).subscribe({
      next: (docs) => {
        setVimeoDocs(docs || [])
        setLoadError(null)
      },
      error: (err) => setLoadError(err.message),
    })

    return () => subscription.unsubscribe()
  }, [documentStore])

  const filteredDocs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q || !vimeoDocs) return vimeoDocs || []
    return vimeoDocs.filter(
      (doc) =>
        doc.name?.toLowerCase().includes(q) ||
        doc._id.toLowerCase().includes(q) ||
        doc.link?.toLowerCase().includes(q),
    )
  }, [vimeoDocs, searchQuery])

  if (loadError) {
    return (
      <Card padding={5} radius={3} tone="critical" border role="alert">
        <Text align="center">{t('video-list.error', {message: loadError})}</Text>
      </Card>
    )
  }

  if (!vimeoDocs) {
    return (
      <Flex padding={6} justify="center" align="center" gap={3}>
        <Spinner muted />
        <Text muted>{t('video-list.loading')}</Text>
      </Flex>
    )
  }

  if (vimeoDocs.length === 0) {
    return (
      <Card padding={5} radius={3} border tone="transparent">
        <Text muted align="center">
          {t('video-list.empty')}
        </Text>
      </Card>
    )
  }

  const countLabel =
    filteredDocs.length === 1
      ? t('video-list.count_one', {count: filteredDocs.length})
      : t('video-list.count_other', {count: filteredDocs.length})

  return (
    <Stack gap={3}>
      <Flex align="center" gap={3}>
        <Box flex={1}>
          <TextInput
            type="search"
            icon={SearchIcon}
            aria-label={t('video-list.search-placeholder')}
            placeholder={t('video-list.search-placeholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.currentTarget.value)}
            fontSize={1}
          />
        </Box>
        <Text as="output" size={1} muted>
          {countLabel}
        </Text>
      </Flex>

      {filteredDocs.length === 0 ? (
        <Card padding={5} radius={3} border tone="transparent">
          <Text muted align="center">
            {t('video-list.no-match')}
          </Text>
        </Card>
      ) : (
        <Stack gap={1}>
          {filteredDocs.map((doc) => (
            <Card
              key={doc._id}
              as={IntentLink}
              intent="edit"
              params={{id: doc._id, type: 'vimeo'}}
              radius={2}
              data-as="a"
              style={{
                textDecoration: 'none',
                // Skips layout and paint of off-screen rows in long libraries
                contentVisibility: 'auto',
                containIntrinsicSize: 'auto 49px',
              }}
            >
              {/* mirrors the `vimeo` schema preview; `Preview` is private in sanity v7 */}
              <DefaultPreview
                title={doc.name || t('video-list.untitled')}
                subtitle={doc.link}
                media={
                  doc.thumbnail ? (
                    <img
                      style={{objectFit: 'cover'}}
                      src={doc.thumbnail}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <DocumentVideoIcon />
                  )
                }
              />
            </Card>
          ))}
        </Stack>
      )}
    </Stack>
  )
})
