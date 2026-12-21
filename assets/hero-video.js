/* Vidéo de fond du premier écran — Le Clos
   La photo d'attente (CSS) s'affiche seule au chargement : c'est elle que Google mesure.
   La vidéo n'est demandée qu'une fois la page entièrement chargée, et jamais si :
   animations réduites, économiseur de données, connexion lente. */
(function () {
  var v = document.querySelector('.hero-video');
  var btn = document.querySelector('.hero-pause');
  if (!v || !btn) return;

  var reduit = window.matchMedia('(prefers-reduced-motion: reduce)');
  var c = navigator.connection || {};
  if (reduit.matches || c.saveData || /(^|-)2g$|3g/.test(c.effectiveType || '')) return;

  var enPause = false;

  function lancer() {
    var portrait = window.matchMedia('(max-aspect-ratio: 1/1)').matches;
    v.src = portrait ? v.dataset.mobile : v.dataset.desktop;
    v.addEventListener('playing', function () {
      v.classList.add('on');
      btn.classList.add('on');
    }, { once: true });
    var p = v.play();
    if (p && p.catch) p.catch(function () { /* lecture refusée : la photo reste */ });

    // Pas de lecture hors écran : économise batterie et processeur
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) {
        if (enPause) return;
        if (e[0].isIntersecting) v.play().catch(function () {}); else v.pause();
      }, { threshold: 0.05 }).observe(v);
    }
  }

  btn.addEventListener('click', function () {
    enPause = !enPause;
    if (enPause) v.pause(); else v.play().catch(function () {});
    btn.setAttribute('aria-pressed', String(enPause));
    var en = /^en/i.test(document.documentElement.lang);
    btn.setAttribute('aria-label', enPause ? (en ? 'Play the video' : 'Relancer la vidéo') : (en ? 'Pause the video' : 'Mettre la vidéo en pause'));
    btn.querySelector('.i-pause').style.display = enPause ? 'none' : '';
    btn.querySelector('.i-play').style.display = enPause ? '' : 'none';
  });

  function quandLibre() {
    if ('requestIdleCallback' in window) requestIdleCallback(lancer, { timeout: 2500 });
    else setTimeout(lancer, 600);
  }
  if (document.readyState === 'complete') quandLibre();
  else window.addEventListener('load', quandLibre, { once: true });
})();
