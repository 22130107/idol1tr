import { folderId, publicFile, publicPage, sha256 } from './public-drive.mjs';

const drive = 'https://www.googleapis.com/drive/v3/files';
const maxBytes = 20 * 1024 * 1024;
const maxChanges = 2; // per album, keeping requests bounded even on large imports
const formats = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']);

async function fromDrive(url, key) {
  const response = await fetch(url, {
    headers: { 'X-Goog-Api-Key': key },
    redirect: 'manual',
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error('Drive HTTP ' + response.status);
  return response;
}

async function listPage(folder, cursor, key) {
  if (!key) return publicPage(folder);
  const url = new URL(drive);
  url.search = new URLSearchParams({
    q: "'" + folder + "' in parents and trashed = false and mimeType contains 'image/'",
    pageSize: '100',
    orderBy: 'name_natural',
    fields: 'nextPageToken,incompleteSearch,files(id,name,mimeType,size,sha256Checksum,version)',
    ...(cursor && { pageToken: cursor }),
  });
  const result = await (await fromDrive(url, key)).json();
  if (!Array.isArray(result.files) || result.incompleteSearch) throw new Error('Incomplete Drive listing');
  return result;
}

async function render(env, bytes, small) {
  const result = await env.IMAGES.input(new Response(bytes).body)
    .transform({ width: small ? 512 : 1800, height: small ? 820 : 1920, fit: 'scale-down' })
    .output({ format: 'image/webp', quality: small ? 70 : 79 });
  const response = result.response();
  if (!response.ok || response.headers.get('content-type') !== 'image/webp') throw new Error('Conversion failed');
  return response.arrayBuffer();
}

function paths(album, file) {
  const stem = file.name.replace(/\.[^.]+$/, '').normalize('NFC')
    .replace(/[^\p{L}\p{M}\p{N} _-]/gu, '').trim().slice(0, 90) || 'photo';
  const name = stem + '-' + crypto.randomUUID();
  return { full: album + '/full/' + name + '.webp', thumb: album + '/thumb/' + name + '.webp' };
}

async function upload(env, file, target, previous, prefix) {
  const response = file.public
    ? await publicFile(file.id)
    : await fromDrive(drive + '/' + encodeURIComponent(file.id) + '?alt=media', env.GOOGLE_DRIVE_API_KEY);
  const size = Number(response.headers.get('content-length') || file.size);
  if (!formats.has(response.headers.get('content-type')?.split(';')[0]) ||
      !(size > 0 && size <= maxBytes)) {
    throw new Error('Invalid source');
  }
  const bytes = await response.arrayBuffer();
  if (bytes.byteLength !== size || (file.size && size !== Number(file.size))) throw new Error('Source changed');
  const checksum = file.public ? await sha256(bytes) : file.sha256Checksum || 'v' + file.version;
  const record = { full: target.full, thumb: target.thumb, checksum, size,
    stamp: file.stamp, modified: response.headers.get('last-modified') };
  if (previous?.checksum === checksum) return record;
  const thumb = await render(env, bytes, true);
  const full = await render(env, bytes, false);
  const options = { httpMetadata: { contentType: 'image/webp' } };
  // The public album lists originals. Publish the full image last.
  await env.PHOTOS.put(prefix + target.thumb, thumb, options);
  await env.PHOTOS.put(prefix + target.full, full, options);
  return record;
}

async function syncAlbum(env, album, folder, tick) {
  const source = await sha256(folder);
  const stateKey = '_sync/' + album + '.json';
  const saved = await env.PHOTOS.get(stateKey);
  let state = saved ? await saved.json() : { files: {}, cursor: '' };
  const switching = Boolean(state.source && state.source !== source);
  if (switching) {
    // Never merge one customer's gallery with another or delete old objects.
    state = { files: {}, cursor: '', prefix: '_albums/' + crypto.randomUUID() + '/' };
  }
  const prefix = state.prefix || '';
  if (!env.GOOGLE_DRIVE_API_KEY) state.cursor = '';
  let cursor = state.cursor;
  let changed = 0;
  let failed = 0;
  let skipped = 0;
  let pages = 0;
  let dirty = false;
  let probes = 0;
  try {
    do {
      const page = await listPage(folder, cursor, env.GOOGLE_DRIVE_API_KEY);
      pages++;
      if (!state.source) {
        state.source = source;
        dirty = Boolean(saved);
      }
      // Rotating HEAD checks catch edits with the same date in the embedded view.
      const probeStart = (tick * 4) % Math.max(1, page.files.length);
      const start = state.after ? page.files.findIndex(file => file.id === state.after) + 1 : 0;
      if (state.after) {
        delete state.after;
        dirty = true;
      }
      for (let index = start; index < page.files.length; index++) {
        const file = page.files[index];
        if (!file.public && (!formats.has(file.mimeType) || !(Number(file.size) > 0 && Number(file.size) <= maxBytes)
            || !/^[\w-]+$/.test(file.id) || !(file.sha256Checksum || file.version))) {
          skipped++;
          continue;
        }
        const previous = Object.hasOwn(state.files, file.id) ? state.files[file.id] : undefined;
        if (!file.public && previous?.checksum === (file.sha256Checksum || 'v' + file.version)) continue;
        try {
          if (file.public && previous) {
            const due = (index - probeStart + page.files.length) % page.files.length < 4;
            if ((!due && previous.stamp === file.stamp) || probes >= 6) continue;
            probes++;
            const head = await publicFile(file.id, 'HEAD');
            const modified = head.headers.get('last-modified');
            if (modified && previous.modified === modified && previous.size === Number(head.headers.get('content-length'))) {
              if (previous.stamp !== file.stamp) {
                previous.stamp = file.stamp;
                dirty = true;
              }
              continue;
            }
          }
          const record = await upload(env, file, previous || paths(album, file), previous, prefix);
          state.files[file.id] = record;
          dirty = true;
          changed++;
        } catch {
          failed++;
        }
        if (changed + failed >= maxChanges) {
          // Continue past failed inputs so two corrupt files cannot starve an album.
          state.after = file.id;
          dirty = true;
          break;
        }
      }
      // Re-read a partially processed page on the next tick.
      if (changed + failed >= maxChanges) break;
      cursor = page.nextPageToken || '';
    } while (cursor && pages < 6);
  } catch (error) {
    // Expired page tokens must not block a later scan.
    if (cursor && error.message === 'Drive HTTP 400') {
      cursor = '';
      delete state.after;
    }
    throw error;
  } finally {
    if ((dirty || state.cursor !== cursor) && (!switching || changed > 0)) {
      state.cursor = cursor;
      const onlyIf = saved ? { etagMatches: saved.etag } : { etagDoesNotMatch: '*' };
      const options = { onlyIf, customMetadata: prefix ? { prefix } : {} };
      if (!await env.PHOTOS.put(stateKey, JSON.stringify(state), options)) throw new Error('State conflict');
    }
  }
  console.log(JSON.stringify({ album, pages, probes, changed, skipped, failed }));
  if (failed) throw new Error('Image sync failed');
}

export default {
  async scheduled(event, env) {
    const tick = Math.floor((event.scheduledTime ?? Date.now()) / 300000);
    let failed = false;
    for (const album of ['home', 'wishes']) {
      try {
        const folder = folderId(env['GOOGLE_DRIVE_' + album.toUpperCase() + '_FOLDER_ID']);
        await syncAlbum(env, album, folder, tick);
      } catch (error) {
        const status = /^(Drive HTTP \d{3}|Drive listing unavailable|No readable Drive images|State conflict|Invalid folder ID)$/.test(error.message)
          ? error.message : 'Sync failed';
        console.error(album, status);
        failed = true;
      }
    }
    if (failed) throw new Error('One or more albums require retry');
  },
};
