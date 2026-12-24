export type BirthdayWish = { message: string; name: string; card?: number };
const storageKey = 'landing.birthdayWish';

export function saveWish(wish: BirthdayWish) {
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(wish));
  } catch {
    // The route also carries the wish if the browser blocks session storage.
  }
}

export function readWish(): BirthdayWish | null {
  try {
    const wish = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null');
    return typeof wish?.message === 'string' && typeof wish.name === 'string' ? wish : null;
  } catch {
    return null;
  }
}
