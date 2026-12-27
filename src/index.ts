import '@sanity/ui/styles.css'
import type {Plugin} from 'sanity'

// @ts-expect-error -- plugin.jsx has no type declarations
import * as plugin from './plugin'

/** @public */
export interface VimeoSyncOptions {
  /** Only sync the videos of this Vimeo folder. Default: `SANITY_STUDIO_VIMEO_FOLDER_ID`, or all videos */
  folderId?: string
}

/**
 * @public
 */
export const vimeoSync: Plugin<VimeoSyncOptions | void> = plugin.vimeoSync
