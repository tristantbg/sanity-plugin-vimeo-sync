import {Card, Stack, Text} from '@sanity/ui'
import {useTranslation} from 'sanity/i18n'
import {IntentLink} from 'sanity/router'

import {vimeoSyncLocaleNamespace} from '../../i18n'

/** Lists the documents of removed videos that could not be deleted. */
export function InexistentWarning({documents}) {
  const {t} = useTranslation(vimeoSyncLocaleNamespace)

  if (documents.length === 0) return null

  const messageKey = documents.length === 1 ? 'inexistent.message_one' : 'inexistent.message_other'

  return (
    <Card padding={4} radius={3} border tone="caution">
      <Stack gap={3}>
        <Text size={1} weight="medium">
          {t(messageKey, {count: documents.length})}
        </Text>
        {documents.map(({_id, name}) => (
          <Text key={_id} size={1}>
            <IntentLink intent="edit" params={{id: _id, type: 'vimeo'}}>
              {name || _id}
            </IntentLink>
          </Text>
        ))}
      </Stack>
    </Card>
  )
}
