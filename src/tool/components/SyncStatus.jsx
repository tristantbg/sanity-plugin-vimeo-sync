import {Card, Flex, Spinner, Stack, Text} from '@sanity/ui'
import {useTranslation} from 'sanity/i18n'

import {ProgressBar} from '../../components/ProgressBar'
import {vimeoSyncLocaleNamespace} from '../../i18n'

/** Progress while syncing, then the outcome. */
export function SyncStatus({status}) {
  const {t} = useTranslation(vimeoSyncLocaleNamespace)

  if (status.type === 'idle') return null

  if (status.type !== 'loading') {
    const failed = status.type === 'error'
    return (
      <Card
        padding={4}
        radius={3}
        border
        tone={failed ? 'critical' : 'positive'}
        role={failed ? 'alert' : 'status'}
      >
        <Text size={1} style={{wordBreak: 'break-word'}}>
          {status.message}
        </Text>
      </Card>
    )
  }

  const label = status.total
    ? t('sync.progress', {current: status.done, total: status.total})
    : t('sync.loading')

  return (
    <Card padding={4} radius={3} border style={{position: 'sticky', top: 0, zIndex: 1}}>
      <Stack gap={3}>
        <Flex align="center" gap={3}>
          <Spinner muted />
          <Text size={1} weight="medium" style={{fontVariantNumeric: 'tabular-nums'}}>
            {label}
          </Text>
        </Flex>
        <ProgressBar value={status.total ? (status.done / status.total) * 100 : 0} label={label} />
      </Stack>
    </Card>
  )
}
