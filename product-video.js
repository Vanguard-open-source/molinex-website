(function (root) {
  const messages = {
    en: {
      button: 'Play the product video',
      link: 'Watch the product video on YouTube',
      title: 'About the Molinex product'
    },
    es: {
      button: 'Reproducir el video del producto',
      link: 'Ver el video del producto en YouTube',
      title: 'Sobre el producto Molinex'
    }
  };

  function init({ section, videoId, labels = messages }) {
    if (typeof videoId !== 'string' || !/^[A-Za-z0-9_-]{11}$/.test(videoId) || videoId.length !== 11) {
      return () => {};
    }

    const frame = section.querySelector('.product-video-frame');
    const play = frame.querySelector('.product-video-play');
    const link = section.querySelector('.product-video-link');
    let player;

    function setLanguage(language) {
      const copy = language === 'es' ? labels.es : labels.en;
      play.textContent = copy.button;
      link.textContent = copy.link;
      if (player) player.title = copy.title;
      return copy;
    }

    link.href = 'https://www.youtube.com/watch?v=' + videoId;
    let copy = setLanguage(section.ownerDocument.documentElement.lang);
    play.addEventListener('click', () => {
      player = section.ownerDocument.createElement('iframe');
      player.title = copy.title;
      player.src = 'https://www.youtube-nocookie.com/embed/' + videoId;
      player.allowFullscreen = true;
      player.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.replaceChildren(player);
      player.focus();
    }, { once: true });
    play.hidden = false;
    link.hidden = false;

    return language => { copy = setLanguage(language); };
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { init };
  else root.MolinexProductVideo = { init };
})(globalThis);
