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

  const player = typeof module !== 'undefined' && module.exports ? require('./media.js') : root.MolinexMedia;
  function init(options) {
    return player.init({ showPlayer: true, ...options, labels: options.labels || messages });
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { init };
  else root.MolinexProductVideo = { init };
})(globalThis);
