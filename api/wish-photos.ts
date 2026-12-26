import type { IncomingMessage, ServerResponse } from 'node:http';
import sharp from 'sharp';

interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  version?: string;
  thumbnailLink?: string;
  resourceKey?: string;
}

interface DrivePage {
  files: DriveFile[];
  nextPageToken?: string;
}

const api = 'https://www.googleapis.com/drive/v3/files';
const recent = new Map<string, { expires: number; page: Promise<DrivePage> }>();

function folderInfo(value: string) {
  const url = value.startsWith('https://') ? new URL(value) : null;
  const id = url ? url.pathname.match(/\/folders\/([\w-]+)/)?.[1] : value;
  const key = url?.searchParams.get('resourcekey');
  if (!id || !/^[\w-]{10,}$/.test(id) || (key && !/^[\w-]+$/.test(key))) {
    throw new Error('Invalid Google Drive folder');
  }
  return { id, key };
}

// Share a short-lived listing across thumbnail requests. Only serve files
// returned by Drive for this folder, never an arbitrary user-supplied URL.
function listPage(folder: string, token: string, apiKey: string) {
  const { id, key } = folderInfo(folder);
  const cacheKey = JSON.stringify([folder, token]);
  const cached = recent.get(cacheKey);
  if (cached && cached.expires > Date.now()) return cached.page;
  const query = new URLSearchParams({
    q: `'${id}' in parents and trashed = false and mimeType contains 'image/'`,
    fields: 'nextPageToken,files(id,name,mimeType,size,version,thumbnailLink,resourceKey)',
    pageSize: '40',
    orderBy: 'name_natural',
    supportsAllDrives: 'true',
    includeItemsFromAllDrives: 'true',
  });
  if (token) query.set('pageToken', token);
  const headers = new Headers({ 'X-Goog-Api-Key': apiKey });
  if (key) headers.set('X-Goog-Drive-Resource-Keys', `${id}/${key}`);
  const page = fetch(`${api}?${query}`, { headers, redirect: 'error', signal: AbortSignal.timeout(10000) })
    .then(async response => {
      if (!response.ok) throw new Error(`Drive list: ${response.status}`);
      const data = await response.json() as DrivePage;
      if (!Array.isArray(data.files)) throw new Error('Missing Drive files');
      return data;
    })
    .catch(error => {
      recent.delete(cacheKey);
      throw error;
    });
  if (recent.size >= 32) recent.delete(recent.keys().next().value!);
  recent.set(cacheKey, { expires: Date.now() + 300000, page });
  return page;
}

const maxInput = 25 * 1024 * 1024;
const maxCache = 32 * 1024 * 1024;
const images = new Map<string, Buffer>();
const pending = new Map<string, Promise<Buffer>>();
let cacheBytes = 0;

async function toWebp(response: Response, small: boolean) {
  const type = response.headers.get('content-type')?.split(';')[0] ?? '';
  if (!response.ok || !response.body || !type.startsWith('image/') || type === 'image/svg+xml') {
    throw new Error('Invalid Drive image');
  }
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > maxInput) {
      await reader.cancel();
      throw new Error('Drive image too large');
    }
    chunks.push(value);
  }
  return sharp(Buffer.concat(chunks, bytes), { limitInputPixels: 50_000_000 })
    .autoOrient()
    .resize({
      width: small ? 512 : 1800,
      height: small ? 820 : 1920,
      fit: 'inside',
      withoutEnlargement: true,
    })
    .webp({ quality: small ? 70 : 79 })
    .toBuffer();
}

async function convertPhoto(file: DriveFile, small: boolean, apiKey: string) {
  // Drive's preview can be much smaller than the 512px grid image.
  if (Number(file.size ?? 0) <= maxInput && file.mimeType !== 'image/svg+xml') {
    const headers = new Headers({ 'X-Goog-Api-Key': apiKey });
    if (file.resourceKey) headers.set('X-Goog-Drive-Resource-Keys', `${file.id}/${file.resourceKey}`);
    try {
      const response = await fetch(`${api}/${encodeURIComponent(file.id)}?alt=media&supportsAllDrives=true`, {
        headers, redirect: 'error', signal: AbortSignal.timeout(30000),
      });
      return await toWebp(response, small);
    } catch (error) {
      if (!file.thumbnailLink) throw error;
    }
  }
  // Let Drive rasterize unsupported formats and unusually large uploads.
  if (!file.thumbnailLink) throw new Error('No Drive preview available');
  const preview = new URL(file.thumbnailLink);
  if (preview.protocol !== 'https:' || !preview.hostname.endsWith('.googleusercontent.com')) {
    throw new Error('Invalid preview host');
  }
  return toWebp(await fetch(preview, { redirect: 'error', signal: AbortSignal.timeout(10000) }), small);
}

function cachedPhoto(file: DriveFile, small: boolean, apiKey: string) {
  if (!file.version) return convertPhoto(file, small, apiKey);
  const key = `${file.id}:${file.version}:${small ? 'thumb' : 'full'}`;
  const hit = images.get(key);
  if (hit) {
    images.delete(key);
    images.set(key, hit);
    return hit;
  }
  const running = pending.get(key);
  if (running) return running;
  const result = convertPhoto(file, small, apiKey).then(image => {
    while (images.size && (cacheBytes + image.length > maxCache || images.size >= 512)) {
      const [oldest, removed] = images.entries().next().value!;
      images.delete(oldest);
      cacheBytes -= removed.length;
    }
    images.set(key, image);
    cacheBytes += image.length;
    return image;
  }).finally(() => pending.delete(key));
  pending.set(key, result);
  return result;
}

export async function handlePhotos(req: IncomingMessage, res: ServerResponse, env: Record<string, string | undefined>) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.writeHead(405).end();

  try {
    const params = new URL(req.url ?? '/', 'http://localhost').searchParams;
    // Keep older wishes clients working. Never accept a folder ID from the browser.
    const album = params.get('album') ?? 'wishes';
    if (album !== 'home' && album !== 'wishes') return res.writeHead(400).end();
    const apiKey = env.GOOGLE_DRIVE_API_KEY?.trim();
    if (!apiKey) return res.writeHead(204).end();
    const folder = album === 'home'
      ? env.GOOGLE_DRIVE_HOME_FOLDER_ID?.trim()
      : env.GOOGLE_DRIVE_WISHES_FOLDER_ID?.trim() || env.GOOGLE_DRIVE_FOLDER_ID?.trim();
    if (!folder) return res.writeHead(204).end();
    const token = params.get('page') ?? '';
    const id = params.get('image');
    if (token.length > 2048 || (id !== null && !/^[\w-]{1,256}$/.test(id))) return res.writeHead(400).end();
    const { files, nextPageToken } = await listPage(folder, token, apiKey);
    if (!id) {
      res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=120');
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      return res.end(JSON.stringify({
        photos: files.map(({ id, name, version }) => ({ id, name, version })),
        next: nextPageToken ?? null,
      }));
    }

    const file = files.find(photo => photo.id === id);
    if (!file) return res.writeHead(404).end();
    const image = await cachedPhoto(file, params.has('thumb'), apiKey);
    res.setHeader('Content-Type', 'image/webp');
    res.setHeader('Content-Length', image.length);
    res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
    res.setHeader('X-Content-Type-Options', 'nosniff');
    const versioned = file.version && params.get('v') === file.version;
    res.setHeader('Cache-Control', versioned
      ? 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=3600'
      : 'public, max-age=60, s-maxage=120');
    res.end(image);
  } catch (error) {
    if (!res.headersSent) res.writeHead(502).end();
    if (!res.destroyed) console.warn('Drive photos unavailable', error instanceof Error ? error.name : 'Error');
  }
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  await handlePhotos(req, res, process.env);
}
