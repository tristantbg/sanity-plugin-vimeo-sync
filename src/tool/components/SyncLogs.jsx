import {Badge, Card, Flex, Stack, Text} from '@sanity/ui'
import {useEffect, useRef} from 'react'
import {useTranslation} from 'sanity/i18n'

import {vimeoSyncLocaleNamespace} from '../../i18n'

export function SyncLogs({logs}) {
  const {t} = useTranslation(vimeoSyncLocaleNamespace)
  const containerRef = useRef(null)

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight
    }
  }, [logs])

  if (logs.length === 0) return null

  return (
    <Card
      ref={containerRef}
      padding={4}
      radius={3}
      border
      role="log"
      aria-label={t('sync.log-label')}
      tabIndex={0}
      style={{maxHeight: 200, overflowY: 'auto'}}
    >
      <Stack gap={3}>
        {logs.map((log) => (
          <Flex key={log.id} gap={3} align="flex-start">
            <Text size={1} muted style={{fontVariantNumeric: 'tabular-nums', flexShrink: 0}}>
              {log.time}
            </Text>
            {log.type !== 'log' && (
              <Badge tone={log.type === 'error' ? 'critical' : 'caution'} fontSize={0}>
                {t(log.type === 'error' ? 'sync.log-error' : 'sync.log-warning')}
              </Badge>
            )}
            <Text size={1} style={{wordBreak: 'break-word'}}>
              {log.message}
            </Text>
          </Flex>
        ))}
      </Stack>
    </Card>
  )
}
