// Only accept Google folder IDs and share links. Never fetch an arbitrary configured URL.
export function folderId(value) {
  let id = value?.trim();
  if (id?.startsWith('https://')) {
    const url = new URL(id);
    if (url.origin !== 'https://drive.google.com') throw new Error('Invalid Drive host');
    id = url.pathname.match(/\/folders\/([\w-]+)\/?$/)?.[1] ?? url.searchParams.get('id');
  }
  if (!id || !/^[\w-]{10,160}$/.test(id)) throw new Error('Invalid folder ID');
  return id;
}

export async function sha256(data) {
  const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : data;
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map(n => n.toString(16).padStart(2, '0')).join('');
}

export async function publicFile(id, method = 'GET') {
  const url = new URL('https://drive.usercontent.google.com/download');
  url.search = new URLSearchParams({ id, export: 'download' });
  const response = await fetch(url, { method, redirect: 'manual', signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error('Drive HTTP ' + response.status);
  return response;
}

// The public embedded view has no API credentials. If Google changes its
// markup or requests login, leave the published album untouched.
export async function publicPage(id) {
  const response = await fetch('https://drive.google.com/embeddedfolderview?id=' + id, {
    redirect: 'manual', signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error('Drive HTTP ' + response.status);
  const html = await response.text();
  if (!html.includes('class="flip-entries"')) throw new Error('Drive listing unavailable');
  const files = [];
  for (const entry of html.split('<div class="flip-entry"').slice(1)) {
    const fileId = entry.match(/href="https:\/\/drive\.google\.com\/file\/d\/([\w-]{10,160})\/view/)?.[1];
    const name = entry.match(/class="flip-entry-title">([^<]+)<\/div>/)?.[1];
    if (!fileId || !name || !/\.(jpe?g|png|webp|avif|gif)$/i.test(name)) continue;
    const stamp = entry.match(/class="flip-entry-last-modified"><div>([^<]+)</)?.[1] ?? '';
    files.push({ id: fileId, name, stamp, public: true });
  }
  if (!files.length && html.includes('/file/d/')) throw new Error('No readable Drive images');
  return { files };
}
