# sanity-plugin-vimeo-sync

> This is a **Sanity Studio v6 (6.27+) and v7** plugin.

Syncs your Vimeo video library into Sanity as structured documents. It fetches all videos (including files, metadata, and thumbnails) from your Vimeo account and creates or updates `vimeo` documents in your dataset.

## Before you start

**Sync all deletes the `vimeo` documents of videos that are no longer on Vimeo**, or no longer in the folder you sync. This includes their drafts and release versions.

- Documents still referenced by other documents are kept, and listed after the sync.
- If Vimeo returns no videos at all, nothing is deleted.
- Changing the access token to another account, or changing the folder ID, makes the previous videos count as removed. Back up your dataset first:

```sh
npx sanity dataset export production backup.tar.gz
```

**Sync new only** never updates or deletes a document.

## Requirements

- **Vimeo PRO** (or higher) account — the plugin requires access to video files, which is only available on paid Vimeo plans.
- **Vimeo API access token** with the following scopes: `private`, `create`, `delete`, `video_files`, `public`.

You can generate an access token from the [Vimeo Developer Dashboard](https://developer.vimeo.com/apps).

## Installation

```sh
npm install sanity-plugin-vimeo-sync
```

## Usage

Add it as a plugin in `sanity.config.ts` (or .js):

```ts
import {defineConfig} from 'sanity'
import {vimeoSync} from 'sanity-plugin-vimeo-sync'

export default defineConfig({
  // ...
  plugins: [
    vimeoSync({
      // Optional: restrict sync to a specific Vimeo folder/project.
      // Can also be set via the SANITY_STUDIO_VIMEO_FOLDER_ID env variable.
      folderId: '',
    }),
  ],
})
```

### Setting the Vimeo Access Token

The access token is stored in your dataset using [@sanity/studio-secrets](https://github.com/sanity-io/sanity-studio-secrets). It is not public, but anyone who can sign in to the Studio can read it.

1. Open your Sanity Studio.
2. Navigate to the **Vimeo Sync** tool in the Studio sidebar.
3. Click **Set access token** and paste your Vimeo API access token. To change it later, use the ⚙ button.

The token is saved per-dataset and is not committed to your codebase.

### Syncing videos

Once the access token is set, use one of the two buttons in the Vimeo Sync tool:

| Button            | New videos | Existing videos | Videos removed from Vimeo  |
| ----------------- | ---------- | --------------- | -------------------------- |
| **Sync new only** | Added      | Unchanged       | Unchanged                  |
| **Sync all**      | Added      | Updated         | Deleted, unless referenced |

Updating refreshes the data that comes from Vimeo, in drafts too. The loop video, start time and duration set by editors are kept.

Vimeo limits how many requests an account can make, so a large library can take several minutes. The sync slows down by itself when it gets close to the limit. Keep the tab open until it finishes. If it is interrupted, start it again.

### Restricting to a Vimeo folder

If you only want to sync videos from a specific Vimeo folder (project), pass its ID via the plugin config:

```ts
vimeoSync({folderId: '12345678'})
```

Or set the `SANITY_STUDIO_VIMEO_FOLDER_ID` environment variable in your Studio's `.env` file:

```env
SANITY_STUDIO_VIMEO_FOLDER_ID=12345678
```

You can find the folder ID in the URL when viewing a folder on vimeo.com (e.g. `https://vimeo.com/manage/folders/12345678`).

## Document schema

The plugin registers a `vimeo` document type with the following fields:

| Field                | Type   | Description                              |
| -------------------- | ------ | ---------------------------------------- |
| `name`               | string | Video title                              |
| `link`               | url    | Vimeo video URL                          |
| `description`        | text   | Video description                        |
| `uri`                | string | Vimeo API URI (e.g. `/videos/123456`)    |
| `duration`           | number | Duration in seconds                      |
| `width`              | number | Original width in pixels                 |
| `height`             | number | Original height in pixels                |
| `aspectRatio`        | number | Computed aspect ratio (`width / height`) |
| `srcset`             | array  | Available video source files             |
| `pictures`           | array  | Available thumbnail sizes                |
| `animatedThumbnails` | object | Animated thumbnail GIFs (see below)      |

### Animated thumbnails

The plugin supports generating animated thumbnail GIFs via the Vimeo API. In the Studio, open any synced `vimeo` document and use the **Animated Thumbnails** field to configure a start time and duration (max 6 seconds). Note: Vimeo limits each video to 4 animated thumbnail sets.

## Querying synced videos

Use GROQ to query synced videos in your front-end:

```groq
// Fetch all synced videos
*[_type == "vimeo"] {
  name,
  link,
  duration,
  aspectRatio,
  "thumbnail": pictures[2].link,
  "sources": srcset[] { link, width, height }
}
```

To reference a Vimeo video from another document, use the `vimeo.video` type provided by the plugin:

```ts
import {defineType, defineField} from 'sanity'

export default defineType({
  name: 'myDocument',
  type: 'document',
  fields: [
    defineField({
      name: 'video',
      title: 'Video',
      type: 'vimeo.video',
    }),
  ],
})
```

`vimeo.video` is a reference type that points to the `vimeo` document type. It includes:

- A **video player preview** — click the thumbnail to play the video inline in the Studio. The player only loads at that point.
- **Video metadata** — title, duration, and resolution displayed below the player.
- A **link to Vimeo** — open the video directly on vimeo.com.
- **Thumbnail preview** — shown in document lists and reference previews.

To query a `vimeo.video` field, dereference it directly:

```groq
*[_type == "myDocument"] {
  video-> {
    name,
    link,
    duration,
    aspectRatio,
    "thumbnail": pictures[2].link,
    "sources": srcset[] { link, width, height }
  }
}
```

## Translations

The interface is in English. To translate it, add a [locale resource bundle](https://www.sanity.io/docs/studio/localizing-studio-ui) for the `vimeo-sync` namespace to your Studio config. The strings are in [src/i18n/resources.js](src/i18n/resources.js). The **Animated Thumbnails** field and the schema titles can't be translated yet.

## Develop & test

This plugin uses [@sanity/plugin-kit](https://github.com/sanity-io/plugin-kit)
with default configuration for build & watch scripts.

See [Testing a plugin in Sanity Studio](https://github.com/sanity-io/plugin-kit#testing-a-plugin-in-sanity-studio)
on how to run this plugin with hotreload in the studio.

### Releasing

```sh
npm version patch # or minor, major
git push --follow-tags
```

Pushing a `v*` tag runs [publish.yml](.github/workflows/publish.yml), which tests, builds and publishes the package to npm.

## License

[MIT](LICENSE) © Tristan Bagot
