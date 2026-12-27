/**
 * Default (en-US) locale strings for sanity-plugin-vimeo-sync.
 *
 * Keys follow the pattern: area.element-name
 * Values support i18next interpolation: {{variable}}
 */
const vimeoSyncLocaleStrings = {
  /* -------------------------------------------------- */
  /*  Plugin / tool chrome                              */
  /* -------------------------------------------------- */

  /** Tool title shown in the sidebar */
  'tool.title': 'Vimeo Sync',

  /** Explains the two sync buttons under the title */
  'tool.description':
    'Import your Vimeo videos into Sanity. “Sync new only” adds missing videos. “Sync all” also updates existing ones and deletes those no longer on Vimeo.',

  /** Loading state when the plugin initialises */
  'tool.loading': 'Loading Vimeo Sync…',

  /** Footer license notice */
  'tool.footer-license': 'License MIT © Tristan Bagot + Daniele Polacco',

  /* -------------------------------------------------- */
  /*  Settings / access-token                           */
  /* -------------------------------------------------- */

  /** Settings dialog title */
  'settings.title': 'Vimeo Sync settings',

  /** Label of the token field */
  'settings.token': 'Vimeo access token',

  /** Button that opens the settings dialog when no token is set */
  'settings.show-token': 'Set access token',

  /* -------------------------------------------------- */
  /*  Missing token banner                              */
  /* -------------------------------------------------- */

  /** Heading when no token is configured */
  'missing-token.heading': 'Connect your Vimeo account',

  /** Body text when no token is configured */
  'missing-token.body':
    'Syncing needs a Vimeo access token. It is saved in this dataset and shared with everyone who uses this Studio.',

  /** Helper text with link to Vimeo dashboard */
  'missing-token.help-prefix': 'Create one in the ',

  /** Link label inside the helper text */
  'missing-token.help-link': 'Vimeo Developer Dashboard',

  /** Suffix after the link */
  'missing-token.help-suffix': '. Required scopes: private, create, delete, video_files, public.',

  /* -------------------------------------------------- */
  /*  Sync actions                                      */
  /* -------------------------------------------------- */

  /** Label on the sync button */
  'sync.button-label': 'Sync all',

  /** Label on the sync-new-only button */
  'sync.button-label-new': 'Sync new only',

  /** Shown while syncing */
  'sync.loading': 'Connecting to Vimeo…',

  /** Progress indicator. {{current}} / {{total}} */
  'sync.progress': '{{current}} of {{total}} videos',

  /** Sync complete message. {{count}} = number synced, {{time}} = timestamp */
  'sync.finished': 'Videos synced: {{count}} (finished at {{time}})',

  /** Shown when a sync stops. {{message}} = error details */
  'sync.error': 'Sync stopped: {{message}}',

  /** Error when video files are missing from the API response */
  'sync.error-missing-files':
    'Missing video files. Ensure your token has the "video_files" scope and your Vimeo account is on a PRO plan or higher.',

  /** Error deleting a specific document. {{id}} = document ID, {{message}} = error details */
  'sync.error-delete': 'Failed to delete {{id}}: {{message}}',

  /** Warning when a batched delete transaction fails and falls back to individual deletes. {{message}} = error details */
  'sync.warn-batch-delete': 'Batch delete failed, retrying documents individually: {{message}}',

  /** Warning when Vimeo lists no video at all, so stale documents are kept */
  'sync.warn-nothing-found':
    'Vimeo returned no videos, so no documents were deleted. Check the access token and folder ID.',

  /** Accessible name of the log panel */
  'sync.log-label': 'Sync log',

  /** Badge on warning lines in the log */
  'sync.log-warning': 'Warning',

  /** Badge on error lines in the log */
  'sync.log-error': 'Error',

  /** Log: total videos on Vimeo. {{count}} = total */
  'sync.log-total': 'Videos on Vimeo: {{count}}',

  /** Log: removing obsolete documents. {{count}} = number to remove */
  'sync.log-removing': 'Removing documents whose video is no longer on Vimeo: {{count}}',

  /** Log: successfully removed obsolete documents. {{success}} / {{total}} */
  'sync.log-removed': 'Removed {{success}} of {{total}}',

  /* -------------------------------------------------- */
  /*  Inexistent / orphaned documents warning           */
  /* -------------------------------------------------- */

  /** Singular form */
  'inexistent.message_one':
    'Found {{count}} removed video that could not be deleted because it is still referenced by other documents:',

  /** Plural form */
  'inexistent.message_other':
    'Found {{count}} removed videos that could not be deleted because they are still referenced by other documents:',

  /* -------------------------------------------------- */
  /*  Video document list                               */
  /* -------------------------------------------------- */

  /** Search placeholder */
  'video-list.search-placeholder': 'Search videos…',

  /** Video count label – singular */
  'video-list.count_one': '{{count}} video',

  /** Video count label – plural */
  'video-list.count_other': '{{count}} videos',

  /** Shown while loading documents from Sanity */
  'video-list.loading': 'Loading videos…',

  /** Empty state – no documents at all */
  'video-list.empty': 'No videos yet. Click “Sync all” to import them.',

  /** Empty state – search yielded no results */
  'video-list.no-match': 'No videos match your search.',

  /** Fallback title for untitled videos */
  'video-list.untitled': 'Untitled',

  /** The list could not be loaded. {{message}} = error details */
  'video-list.error': 'Could not load the videos: {{message}}',

  /* -------------------------------------------------- */
  /*  Video input (reference field)                     */
  /* -------------------------------------------------- */

  /** Loading state in the video preview */
  'video-input.loading': 'Loading video preview…',

  /** Error loading referenced video */
  'video-input.error': 'Error loading video: {{message}}',

  /** Thumbnail alt text fallback */
  'video-input.thumbnail-alt': 'Video thumbnail',

  /** Accessible name of the play button on the thumbnail. {{name}} = video name */
  'video-input.play': 'Play {{name}}',

  /** Link to the video on Vimeo */
  'video-input.open-on-vimeo': 'Open on Vimeo',
}

export default vimeoSyncLocaleStrings
