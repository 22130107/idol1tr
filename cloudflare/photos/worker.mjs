const types = { webp: 'image/webp', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', avif: 'image/avif', gif: 'image/gif' };
const headers = {
  'Access-Control-Allow-Origin': '*',
  'X-Content-Type-Options': 'nosniff',
  'Content-Security-Policy': "default-src 'none'; sandbox",
};
const byName = new Intl.Collator('en', { numeric: true });
const pageSize = 40;

// Only these raster files are public. Never proxy arbitrary bucket keys.
function parseKey(key) {
  const match = /^(home|wishes)\/(?:(full|thumb)\/)?([^./\\\x00-\x1f][^/\\\x00-\x1f]*)\.([a-zA-Z]+)$/.exec(key);
  if (!match) return;
  const [, album, folder, stem, ext] = match;
  const type = types[ext.toLowerCase()];
  if (typeof type !== 'string') return;
  // Existing exports use two different 12-digit content hashes per pair.
  const name = folder ? stem.replace(/-[a-f0-9]{12}$/i, '') : stem;
  return { album, folder, name, type };
}

function photoPath(object) {
  return '/' + object.key.split('/').map(encodeURIComponent).join('/') + '?v=' + encodeURIComponent(object.etag);
}

async function listPhotos(bucket, album, offset, prefix) {
  const originals = [];
  const thumbs = new Map();
  let cursor;
  do {
    const result = await bucket.list({ prefix: prefix + album + '/', cursor, limit: 1000 });
    for (const item of result.objects) {
      const object = { key: item.key.slice(prefix.length), etag: item.etag };
      const info = parseKey(object.key);
      if (!info || info.album !== album) continue;
      if (info.folder === 'thumb') thumbs.set(info.name, object);
      else originals.push({ object, ...info });
    }
    cursor = result.truncated ? result.cursor : undefined;
  } while (cursor);

  originals.sort((a, b) => byName.compare(a.name, b.name));
  const photos = originals.slice(offset, offset + pageSize).map(({ object, name, folder }) => {
    const thumb = folder === 'full' && thumbs.get(name);
    return { id: object.key, name, src: photoPath(object), thumb: photoPath(thumb || object) };
  });
  const next = offset + pageSize < originals.length ? String(offset + pageSize) : null;
  return Response.json({ photos, next }, { headers: { ...headers, 'Cache-Control': 'public, max-age=60' } });
}

function error(status) {
  return new Response(null, { status, headers: { ...headers, 'Cache-Control': 'no-store' } });
}

export default {
  async fetch(request, env, ctx) {
    if (!['GET', 'HEAD'].includes(request.method)) return error(405);
    const url = new URL(request.url);
    let key;
    try {
      key = decodeURIComponent(url.pathname.slice(1));
    } catch {
      return error(400);
    }
    const isList = key === 'home' || key === 'wishes';
    const file = parseKey(key);
    if (!isList && !file) return error(404);
    const page = url.searchParams.get('page') ?? '0';
    if (isList && (!/^\d{1,8}$/.test(page) || Number(page) % pageSize)) return error(400);
    const version = url.searchParams.get('v');
    const cacheKey = new Request(url.origin + '/' + key.split('/').map(encodeURIComponent).join('/')
      + (isList ? '?page=' + Number(page) : version ? '?v=' + encodeURIComponent(version) : ''));
    const cache = caches.default;
    let response = await cache.match(cacheKey);
    if (!response) {
      // Only the Cron can choose the active storage prefix. Drive IDs stay private.
      const album = isList ? key : file.album;
      const state = await env.PHOTOS.head('_sync/' + album + '.json');
      const prefix = state?.customMetadata?.prefix || '';
      if (prefix && !/^_albums\/[\da-f-]{36}\/$/.test(prefix)) return error(503);
      if (isList) {
        response = await listPhotos(env.PHOTOS, key, Number(page), prefix);
      } else {
        const object = await env.PHOTOS.get(prefix + key);
        if (!object) return error(404);
        response = new Response(object.body, {
          headers: {
            ...headers,
            'Content-Type': file.type,
            'Content-Length': String(object.size),
            'ETag': object.httpEtag,
            'Cache-Control': version === object.etag ? 'public, max-age=86400' : 'public, max-age=60',
          },
        });
      }
      ctx.waitUntil(cache.put(cacheKey, response.clone()));
    }
    return request.method === 'HEAD' ? new Response(null, response) : response;
  },
};
