/* Shared media infrastructure; section content stays with each consumer. */
(function (root) {
  const defaultLabels = {
    en: { button: 'Play video', link: 'Watch on YouTube', title: 'Molinex video' },
    es: { button: 'Reproducir video', link: 'Ver en YouTube', title: 'Video de Molinex' }
  };
  const idPattern = /^[A-Za-z0-9_-]{11}$/;

  function normalizeVideoId(value) {
    if (typeof value !== 'string' || value !== value.trim()) return null;
    if (idPattern.test(value)) return value;
    try {
      const url = new URL(value);
      if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;
      let id;
      if (url.hostname === 'youtu.be') {
        if (!/^\/[A-Za-z0-9_-]{11}\/?$/.test(url.pathname)) return null;
        id = url.pathname.split('/')[1];
      } else if (['youtube.com', 'www.youtube.com', 'www.youtube-nocookie.com'].includes(url.hostname)) {
        if (url.pathname === '/watch' && url.hostname !== 'www.youtube-nocookie.com') id = url.searchParams.get('v');
        else if (/^\/(?:embed|shorts)\/[A-Za-z0-9_-]{11}\/?$/.test(url.pathname)) id = url.pathname.split('/')[2];
      }
      return typeof id === 'string' && idPattern.test(id) ? id : null;
    } catch {
      return null;
    }
  }

  function localPoster(value) {
    return typeof value === 'string' && /^(?:\.\/)?assets\/[A-Za-z0-9_./-]+$/.test(value) &&
      !value.split('/').includes('..') ? value : null;
  }

  function init({ section, videoId, labels = defaultLabels, title, poster, showPlayer = false } = {}) {
    if (!section) return () => {};
    const safePoster = localPoster(poster);
    if (safePoster) {
      const image = section.querySelector('.product-video-frame img');
      if (image) image.src = safePoster;
    }
    const id = normalizeVideoId(videoId);
    const frame = section.querySelector('.product-video-frame');
    const play = frame?.querySelector('.product-video-play');
    const link = section.querySelector('.product-video-link');
    if (!play || !link) return () => {};
    play.hidden = true;
    link.hidden = true;
    if (!id) return () => {};
    frame.classList?.add('molinex-media-frame');
    play.type = 'button';
    let player;
    let copy;
    function setLanguage(language) {
      const lang = language === 'es' ? 'es' : 'en';
      const label = labels[lang] || defaultLabels[lang];
      copy = { ...label, title: typeof title === 'string' && title ? title :
        typeof title?.[lang] === 'string' && title[lang] ? title[lang] : label.title };
      play.textContent = copy.button;
      link.textContent = copy.link;
      if (player) player.title = copy.title;
    }
    link.href = 'https://www.youtube.com/watch?v=' + id;
    setLanguage(section.ownerDocument.documentElement.lang);
    function mountPlayer(focus = false) {
      if (player) return;
      player = section.ownerDocument.createElement('iframe');
      player.title = copy.title;
      player.src = 'https://www.youtube-nocookie.com/embed/' + id;
      player.allowFullscreen = true;
      player.allow = 'fullscreen; encrypted-media; picture-in-picture';
      player.tabIndex = 0;

      player.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.replaceChildren(player);
      if (focus) player.focus();
    }
    if (showPlayer) mountPlayer();
    else play.addEventListener('click', () => mountPlayer(true), { once: true });
    play.hidden = showPlayer;
    link.hidden = false;
    return setLanguage;
  }

  const api = { init, normalizeVideoId, localPoster };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MolinexMedia = api;
})(globalThis);
