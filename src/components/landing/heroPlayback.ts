// The pinned video can remain in the viewport after it fades into the photo.
export function watchHeroPlayback(video: HTMLVideoElement) {
  let inView = !('IntersectionObserver' in window);
  let playing = false;

  function update() {
    const visible = inView && !document.hidden && video.style.opacity !== '0';
    if (playing === visible) return;
    playing = visible;
    if (visible) void video.play().catch(() => {});
    else video.pause();
  }

  const observer = 'IntersectionObserver' in window
    ? new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        update();
      })
    : null;
  observer?.observe(video);
  document.addEventListener('visibilitychange', update);
  update();

  return {
    update,
    dispose() {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', update);
      video.pause();
    },
  };
}
