import {CogIcon} from '@sanity/icons/Cog'
import {SettingsView} from '@sanity/studio-secrets'
import {Button, Flex, Heading, Stack, Text} from '@sanity/ui'
import {useTranslation} from 'sanity/i18n'

import {namespace} from '../../constants'
import {vimeoSyncLocaleNamespace} from '../../i18n'

export function SyncHeader({onSync, onSyncNew, syncing, hasToken, showSettings, setShowSettings}) {
  const {t} = useTranslation(vimeoSyncLocaleNamespace)

  return (
    <Flex align="flex-start" justify="space-between" gap={4} wrap="wrap">
      <Stack gap={3} flex={1} style={{minWidth: 240}}>
        <Heading as="h1" size={3}>
          {t('tool.title')}
        </Heading>
        <Text size={1} muted style={{maxWidth: '60ch'}}>
          {t('tool.description')}
        </Text>
      </Stack>

      <Flex gap={2} align="center" wrap="wrap" style={{flexShrink: 0}}>
        <Button
          icon={CogIcon}
          mode="bleed"
          aria-label={t('settings.title')}
          title={t('settings.title')}
          onClick={() => setShowSettings(true)}
          disabled={syncing}
        />
        <Button
          mode="ghost"
          text={t('sync.button-label-new')}
          onClick={onSyncNew}
          disabled={syncing || !hasToken}
        />
        <Button
          tone="primary"
          text={t('sync.button-label')}
          onClick={onSync}
          disabled={syncing || !hasToken}
        />
      </Flex>

      {showSettings && (
        <SettingsView
          title={t('settings.title')}
          namespace={namespace}
          keys={[{key: 'apiKey', title: t('settings.token')}]}
          onClose={() => setShowSettings(false)}
        />
      )}
    </Flex>
  )
}
