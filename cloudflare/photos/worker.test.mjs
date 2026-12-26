import test from 'node:test';
import assert from 'node:assert/strict';
import worker from './worker.mjs';

function fixture(keys, prefix = '') {
  const cache = new Map();
  globalThis.caches = { default: {
    match: async req => cache.get(req.url)?.clone(),
    put: async (req, res) => cache.set(req.url, res),
  } };
  const PHOTOS = {
    async head() { return { customMetadata: { prefix } }; },
    async list({ prefix, cursor = '0' }) {
      const all = keys.filter(key => key.startsWith(prefix));
      const start = Number(cursor);
      const objects = all.slice(start, start + 10).map(key => ({ key, etag: 'v1' }));
      return { objects, truncated: start + 10 < all.length, cursor: String(start + 10) };
    },
    async get(key) {
      return keys.includes(key) ? { body: 'data', size: 4, etag: 'v1', httpEtag: '"v1"' } : null;
    },
  };
  return (path, method = 'GET') => worker.fetch(
    new Request('https://example.test' + path, { method }), { PHOTOS }, { waitUntil() {} },
  );
}

test('a switched album only serves the new prefix, never its internal path', async () => {
  const prefix = '_albums/' + crypto.randomUUID() + '/';
  const get = fixture(['home/old.jpg', prefix + 'home/full/new.webp'], prefix);
  const { photos } = await (await get('/home')).json();
  assert.deepEqual(photos.map(p => p.name), ['new']);
  assert.equal((await get(photos[0].src)).status, 200);
  assert.equal((await get('/home/old.jpg')).status, 404);
  assert.equal((await get('/' + prefix + 'home/full/new.webp')).status, 404);
  assert.equal((await get('/_sync/home.json')).status, 404);
});

test('pairs exported thumbnails, accepts direct uploads, and separates albums', async () => {
  const get = fixture([
    'home/full/01-22-0b682a18f951.webp', 'home/thumb/01-22-0cb29ab54f8b.webp',
    'home/02 stage #1.JPG', 'home/photos.json', 'home/thumb/orphan.webp', 'wishes/a.png',
  ]);
  const { photos, next } = await (await get('/home')).json();
  assert.equal(next, null);
  assert.deepEqual(photos.map(p => p.name), ['01-22', '02 stage #1']);
  assert.equal(photos[0].thumb, '/home/thumb/01-22-0cb29ab54f8b.webp?v=v1');
  assert.equal(photos[1].thumb, photos[1].src);
  assert.equal((await get(photos[1].src)).headers.get('content-type'), 'image/jpeg');
  assert.equal((await (await get('/wishes')).json()).photos.length, 1);
});

test('handles R2 cursors and gallery pages', async () => {
  const get = fixture(Array.from({ length: 43 }, (_, i) => 'home/' + i + '.webp'));
  const first = await (await get('/home')).json();
  assert.equal(first.photos.length, 40);
  const second = await (await get('/home?page=' + first.next)).json();
  assert.equal(second.next, null);
  assert.deepEqual(second.photos.map(p => p.name), ['40', '41', '42']);
  assert.deepEqual((await (await get('/wishes')).json()).photos, []);
});

test('only allows reads of supported album images', async () => {
  const paths = ['/other/file.jpg', '/home/photos.json', '/home/nested/a.png', '/home/.hidden.jpg', '/wishes/x.svg'];
  const get = fixture(paths.map(p => p.slice(1)));
  for (const path of paths) assert.equal((await get(path)).status, 404);
  for (const method of ['POST', 'DELETE', 'PUT']) assert.equal((await get('/home', method)).status, 405);
  assert.equal((await get('/home?page=bogus')).status, 400);
});
