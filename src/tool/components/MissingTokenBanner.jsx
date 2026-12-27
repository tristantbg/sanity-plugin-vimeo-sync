import {Button, Card, Flex, Heading, Stack, Text} from '@sanity/ui'
import {useTranslation} from 'sanity/i18n'

import {vimeoSyncLocaleNamespace} from '../../i18n'

export function MissingTokenBanner({onSetToken}) {
  const {t} = useTranslation(vimeoSyncLocaleNamespace)

  return (
    <Card padding={4} radius={3} border tone="caution">
      <Stack gap={4}>
        <Heading as="h2" size={1}>
          {t('missing-token.heading')}
        </Heading>
        <Text size={1}>{t('missing-token.body')}</Text>
        <Text size={1} muted>
          {t('missing-token.help-prefix')}
          <a href="https://developer.vimeo.com/apps" target="_blank" rel="noopener noreferrer">
            {t('missing-token.help-link')}
          </a>
          {t('missing-token.help-suffix')}
        </Text>
        <Flex>
          <Button text={t('settings.show-token')} tone="primary" onClick={onSetToken} />
        </Flex>
      </Stack>
    </Card>
  )
}
