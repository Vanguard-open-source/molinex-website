(function (root) {
  const messages = {
  "en": {
    "eyebrow": "About the team",
    "title": "Meet Vanguard, the team behind Molinex.",
    "intro": "Five students collaborating on Molinex, an academic project for rice mills.",
    "nav": "Team",
    "members": "Vanguard members",
    "videoTitle": "Meet the Vanguard team",
    "videoDescription": "Get to know the five members and their contributions to Molinex. The team video will appear here when it is available.",
    "play": "Play the team video",
    "link": "Watch the team video on YouTube"
  },
  "es": {
    "eyebrow": "Sobre el equipo",
    "title": "Conoce a Vanguard, el equipo detrás de Molinex.",
    "intro": "Cinco estudiantes colaboran en Molinex, un proyecto académico para molinos de arroz.",
    "nav": "Equipo",
    "members": "Integrantes de Vanguard",
    "videoTitle": "Conoce al equipo Vanguard",
    "videoDescription": "Conoce a los cinco integrantes y sus aportes a Molinex. El video del equipo aparecerá aquí cuando esté disponible.",
    "play": "Reproducir el video del equipo",
    "link": "Ver el video del equipo en YouTube"
  }
};
  function init({ section, videoId, title, poster, player = root.MolinexProductVideo, getCopy = language => messages[language] }) {
    const labels = Object.fromEntries(['en', 'es'].map(language => {
      const copy = getCopy(language) || messages[language];
      return [language, { button: copy.play, link: copy.link, title: copy.videoTitle }];
    }));
    const setVideoLanguage = player.init({ section, videoId, labels, title, poster, showPlayer: false });
    return language => {
      const copy = getCopy(language) || messages[language === 'es' ? 'es' : 'en'];
      setVideoLanguage(language);
      section.querySelectorAll('[data-team-copy]').forEach(node => { node.textContent = copy[node.dataset.teamCopy]; });
      section.querySelector('.team-grid').setAttribute('aria-label', copy.members);
      section.ownerDocument.querySelector('.team-nav-link').textContent = copy.nav;
      section.ownerDocument.querySelector('.footer-team-link').textContent = copy.eyebrow;
    };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { init };
  else root.MolinexTeam = { init };
})(globalThis);
