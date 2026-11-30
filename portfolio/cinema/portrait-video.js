(() => {
  'use strict';
  const video = document.querySelector('.author-portrait video');
  if (!video) return;
  const body = document.body;
  let visible = false;
  let pending = false;
  let failed = false;
  video.muted = true;
  video.defaultMuted = true;
  const mayPlay = () => visible && !document.hidden && !failed &&
    !body.classList.contains('paused') && !body.classList.contains('reduced');
  function sync() {
    if (!mayPlay()) { video.pause(); return; }
    if (pending || !video.paused) return;
    pending = true;
    const attempt = video.play();
    if (attempt) attempt.catch(() => {}).finally(() => {
      pending = false;
      if (!mayPlay()) video.pause();
    });
    else pending = false;
  }
  const observer = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    sync();
  }, { threshold: 0 });
  observer.observe(video);
  new MutationObserver(sync).observe(body, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pageshow', sync);
  video.addEventListener('error', () => {
    failed = true;
    video.pause();
    video.hidden = true;
  });
})();
