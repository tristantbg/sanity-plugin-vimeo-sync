import {useSecrets} from '@sanity/studio-secrets'
import {Container, Flex, Spinner, Stack, Text} from '@sanity/ui'
import {useEffect, useState} from 'react'
import {useClient} from 'sanity'
import {useTranslation} from 'sanity/i18n'

import {namespace} from '../constants'
import {setPluginConfig} from '../helpers'
import {vimeoSyncLocaleNamespace} from '../i18n'
import {InexistentWarning} from './components/InexistentWarning'
import {MissingTokenBanner} from './components/MissingTokenBanner'
import {SyncHeader} from './components/SyncHeader'
import {SyncLogs} from './components/SyncLogs'
import {SyncStatus} from './components/SyncStatus'
import {VideoList} from './components/VideoList'
import {syncVimeo} from './sync'

export const VimeoSyncView = ({folderId}) => {
  const {t} = useTranslation(vimeoSyncLocaleNamespace)
  const {secrets, loading} = useSecrets(namespace)
  const accessToken = secrets?.apiKey
  const client = useClient({apiVersion: '2025-02-07'})

  const [status, setStatus] = useState({type: 'idle'})
  const [logs, setLogs] = useState([])
  const [keptDocuments, setKeptDocuments] = useState([])
  const [showSettings, setShowSettings] = useState(false)

  useEffect(() => {
    if (accessToken) setPluginConfig({accessToken})
  }, [accessToken])

  const handleSync = async (newOnly) => {
    setStatus({type: 'loading', done: 0, total: 0})
    setLogs([])
    setKeptDocuments([])
    try {
      const {count, kept} = await syncVimeo({
        client,
        folderId: folderId || process.env.SANITY_STUDIO_VIMEO_FOLDER_ID,
        newOnly,
        t,
        log: (type, message) =>
          setLogs((prev) => [
            ...prev,
            {id: prev.length, type, message, time: new Date().toLocaleTimeString()},
          ]),
        onProgress: (done, total) => setStatus({type: 'loading', done, total}),
      })
      setKeptDocuments(kept)
      setStatus({
        type: 'finished',
        message: t('sync.finished', {
          count,
          time: new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'}),
        }),
      })
    } catch (error) {
      console.error('Vimeo sync failed', error)
      setStatus({type: 'error', message: t('sync.error', {message: error.message})})
    }
  }

  return (
    <Container width={4} paddingX={4} paddingY={5} sizing="border">
      {loading ? (
        <Flex padding={6} justify="center" align="center" gap={3}>
          <Spinner muted />
          <Text muted>{t('tool.loading')}</Text>
        </Flex>
      ) : (
        <Stack gap={5}>
          <SyncHeader
            onSync={() => handleSync(false)}
            onSyncNew={() => handleSync(true)}
            syncing={status.type === 'loading'}
            hasToken={Boolean(accessToken)}
            showSettings={showSettings}
            setShowSettings={setShowSettings}
          />

          {!accessToken && <MissingTokenBanner onSetToken={() => setShowSettings(true)} />}

          <SyncStatus status={status} />
          <InexistentWarning documents={keptDocuments} />
          <SyncLogs logs={logs} />

          <VideoList />

          <Text size={0} muted>
            {t('tool.footer-license')}
          </Text>
        </Stack>
      )}
    </Container>
  )
}
