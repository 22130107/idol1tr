import test from 'node:test';
import assert from 'node:assert/strict';
import worker from './worker.mjs';
import { folderId, sha256 } from './public-drive.mjs';

function photo(id, hash = id) {
  return { id, name: id + '.jpg', mimeType: 'image/jpeg', size: '3', sha256Checksum: hash };
}

function fixture(t, home, wishes = []) {
  const objects = new Map();
  const downloads = [];
  const writes = [];
  const env = {
    GOOGLE_DRIVE_HOME_FOLDER_ID: 'home-folder',
    GOOGLE_DRIVE_WISHES_FOLDER_ID: 'wishes-folder',
    GOOGLE_DRIVE_API_KEY: 'test-only',
    PHOTOS: {
      async get(key) {
        return objects.has(key) ? { json: () => JSON.parse(objects.get(key)), etag: 'test' } : null;
      },
      async put(key, data) {
        objects.set(key, data);
        writes.push(key);
        return { etag: 'test' };
      },
    },
    IMAGES: {
      input(stream) {
        return { transform: ({ width }) => ({
          async output({ format }) {
            assert.equal(format, 'image/webp');
            assert.equal(await new Response(stream).text(), 'jpg');
            return { response: () => new Response(String(width), { headers: { 'content-type': format } }) };
          },
        }) };
      },
    },
  };
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    url = new URL(url);
    assert.equal(url.origin, 'https://www.googleapis.com');
    assert.equal(options.redirect, 'manual');
    assert.equal(options.headers['X-Goog-Api-Key'], 'test-only');
    if (url.searchParams.has('alt')) {
      const id = url.pathname.split('/').at(-1);
      downloads.push(id);
      if (id.startsWith('bad')) return new Response(null, { status: 503 });
      return new Response('jpg', { headers: { 'content-type': 'image/jpeg' } });
    }
    const files = url.searchParams.get('q').includes("'home-folder'") ? home : wishes;
    if (files.length > 3 && !url.searchParams.has('pageToken')) {
      return Response.json({ files: files.slice(0, 3), nextPageToken: 'next' });
    }
    return Response.json({ files: files.length > 3 ? files.slice(3) : files });
  });
  return { env, objects, downloads, writes, run: () => worker.scheduled({}, env) };
}

test('no configured folders means no Drive or R2 writes and no public handler', async t => {
  const f = fixture(t, [photo('one')]);
  delete f.env.GOOGLE_DRIVE_API_KEY;
  delete f.env.GOOGLE_DRIVE_HOME_FOLDER_ID;
  delete f.env.GOOGLE_DRIVE_WISHES_FOLDER_ID;
  await assert.rejects(f.run());
  assert.equal(worker.fetch, undefined);
  assert.equal(globalThis.fetch.mock.calls.length, 0);
  assert.equal(f.writes.length, 0);
});

test('accepts Google folder URLs or IDs, never arbitrary hosts', () => {
  assert.equal(folderId('https://drive.google.com/drive/u/0/folders/home-folder?usp=sharing'), 'home-folder');
  assert.equal(folderId('home-folder'), 'home-folder');
  assert.throws(() => folderId('https://example.com/folders/home-folder'));
  assert.throws(() => folderId(''));
});

test('public Drive import, change detection and customer switch', async t => {
  const f = fixture(t, []);
  delete f.env.GOOGLE_DRIVE_API_KEY;
  let stamp = 'Monday';
  let downloaded = 0;
  let markupOK = true;
  const html = () => '<div class="flip-entries"><div class="flip-entry" id="test">' +
    '<a href="https://drive.google.com/file/d/abcdefghijk01/view?usp=drive_web">' +
    '<div class="flip-entry-title">01 photo.jpg</div></a>' +
    '<div class="flip-entry-last-modified"><div>' + stamp + '</div></div></div></div>';
  globalThis.fetch.mock.mockImplementation(async (url, opts) => {
    url = new URL(url);
    assert.equal(opts.headers, undefined);
    assert.equal(opts.redirect, 'manual');
    if (url.hostname === 'drive.google.com') {
      if (!markupOK) return new Response('<html>Sign in</html>');
      return new Response(url.searchParams.get('id') === 'wishes-folder' ? '<div class="flip-entries"></div>' : html());
    }
    assert.equal(url.hostname, 'drive.usercontent.google.com');
    if (opts.method === 'GET') downloaded++;
    return new Response(opts.method === 'HEAD' ? null : 'jpg', {
      headers: { 'content-type': 'image/jpeg', 'content-length': '3', 'last-modified': stamp },
    });
  });
  await f.run();
  await f.run();
  assert.equal(downloaded, 1);
  stamp = 'Tuesday';
  await f.run();
  assert.equal(downloaded, 2);
  assert.equal(f.writes.filter(k => k.startsWith('home/full/')).length, 1);
  const before = f.objects.get('_sync/home.json');
  f.env.GOOGLE_DRIVE_HOME_FOLDER_ID = 'another-folder';
  markupOK = false;
  await assert.rejects(f.run());
  assert.equal(f.objects.get('_sync/home.json'), before);
  markupOK = true;
  await f.run();
  const state = JSON.parse(f.objects.get('_sync/home.json'));
  assert.equal(state.source, await sha256('another-folder'));
  assert.match(state.prefix, /^_albums\//);
  assert(f.writes.some(k => k.startsWith(state.prefix + 'home/full/')));
});

test('initial index skips previous exports and updates the same pair on new content', async t => {
  const files = [photo('one')];
  const f = fixture(t, files);
  f.objects.set('_sync/home.json', JSON.stringify({ source: await sha256('home-folder'), files: { one: {
    checksum: 'one', full: 'home/full/a.webp', thumb: 'home/thumb/a.webp',
  } }, cursor: '' }));
  await f.run();
  assert.deepEqual(f.writes, []);
  files[0].sha256Checksum = 'changed';
  await f.run();
  assert.deepEqual(f.writes, ['home/thumb/a.webp', 'home/full/a.webp', '_sync/home.json']);
  assert.equal(new TextDecoder().decode(f.objects.get('home/thumb/a.webp')), '512');
  assert.equal(new TextDecoder().decode(f.objects.get('home/full/a.webp')), '1800');
  await f.run();
  files.pop();
  await f.run();
  assert.deepEqual(f.downloads, ['one']);
  assert(f.objects.has('home/full/a.webp'));
});

test('bounded batches, next pages, both albums and no duplicate downloads', async t => {
  const f = fixture(t, ['a', 'b', 'c', 'd', 'e'].map(id => photo(id)), [photo('w')]);
  await f.run();
  assert.deepEqual(f.downloads, ['a', 'b', 'w']);
  await f.run();
  await f.run();
  await f.run();
  assert.deepEqual(f.downloads, ['a', 'b', 'w', 'c', 'd', 'e']);
  assert.equal(f.writes.filter(k => k.startsWith('wishes/')).length, 2);
  assert.equal(f.writes.filter(k => k.startsWith('home/')).length, 10);
});

test('failures are retryable and cannot block another album or later photos', async t => {
  const f = fixture(t, [photo('bad1'), photo('bad2'), photo('good')], [photo('other')]);
  await assert.rejects(f.run());
  await f.run();
  assert.deepEqual(f.downloads, ['bad1', 'bad2', 'other', 'good']);
  await assert.rejects(f.run());
  assert.deepEqual(f.downloads.slice(-2), ['bad1', 'bad2']);
  assert(!f.writes.some(key => key.includes('bad')));
});
