import { useEffect, useRef, useState } from 'react';

interface DrivePage {
  photos: { id: string; name: string; version?: string }[];
  next: string | null;
}

interface AlbumPhoto {
  id: string;
  src: string;
  thumb: string;
  alt: string;
}

type Album = 'home' | 'wishes';
type Source = 'r2' | 'drive';
interface AlbumPage {
  photos: AlbumPhoto[];
  next: string | null;
}

const worker = import.meta.env.VITE_PHOTO_WORKER_URL ?? 'https://idol1tr-photos.hyundate.workers.dev';

async function loadPage(album: Album, page: string, source: Source, signal: AbortSignal): Promise<AlbumPage | null> {
  if (source === 'r2') {
    const url = new URL('/' + album, worker);
    if (page) url.searchParams.set('page', page);
    const response = await fetch(url, { signal: AbortSignal.any([signal, AbortSignal.timeout(6000)]) });
    if (!response.ok) throw new Error('R2 album unavailable');
    const data: { photos: { id: string; name: string; src: string; thumb: string }[]; next: string | null } = await response.json();
    return {
      next: data.next,
      photos: data.photos.map(({ id, name, src, thumb }) => ({
        id, alt: name, src: new URL(src, url).href, thumb: new URL(thumb, url).href,
      })),
    };
  }

  const endpoint = '/api/wish-photos';
  const params = new URLSearchParams({ album });
  if (page) params.set('page', page);
  const response = await fetch(endpoint + '?' + params, { signal });
  if (response.status === 204) return null;
  if (!response.ok) throw new Error('Drive unavailable');
  const data: DrivePage = await response.json();
  return {
    next: data.next,
    photos: data.photos.map(({ id, name, version }) => {
      const query = new URLSearchParams(params);
      query.set('image', id);
      if (version) query.set('v', version);
      const src = endpoint + '?' + query;
      return { id, src, thumb: src + '&thumb=1', alt: name.replace(/\.[^.]+$/, '') };
    }),
  };
}

export function useAlbumPhotos(album: Album) {
  // null means unavailable. An intentionally empty album stays empty.
  const [items, setItems] = useState<AlbumPhoto[] | null>(null);
  const source = useRef<Source>(worker ? 'r2' : 'drive');
  const [page, setPage] = useState('');
  const [next, setNext] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const more = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      setLoading(true);
      setFailed(false);
      let data: AlbumPage | null;
      try {
        data = await loadPage(album, page, source.current, controller.signal);
      } catch (error) {
        // Never mix R2 offsets and Drive page tokens within one album.
        if (controller.signal.aborted || page || source.current !== 'r2') throw error;
        data = await loadPage(album, page, 'drive', controller.signal);
        if (!controller.signal.aborted) source.current = 'drive';
      }
      if (controller.signal.aborted || !data) return;
      const incoming = data.photos;
      setItems(previous => {
        if (!previous) return incoming;
        const seen = new Set(previous.map(item => item.id));
        return [...previous, ...incoming.filter(item => !seen.has(item.id))];
      });
      setNext(data.next === page ? null : data.next);
    };
    load().catch(() => {
      if (!controller.signal.aborted) setFailed(true);
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [album, page, retry]);

  useEffect(() => {
    if (!next || loading || failed || !more.current || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setPage(next);
    }, { rootMargin: '0px 0px 900px' });
    observer.observe(more.current);
    return () => observer.disconnect();
  }, [next, loading, failed]);

  return {
    items, more, loading, failed, hasMore: !!next,
    loadMore: () => failed ? setRetry(n => n + 1) : next && setPage(next),
  };
}
