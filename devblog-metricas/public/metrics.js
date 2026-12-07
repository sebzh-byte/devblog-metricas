/* Script de métricas del dev-blog.
   Pégalo antes de </body> en cada sitio estático:
   <script src="https://TU-METRICAS.vercel.app/metrics.js" data-site="landing" defer></script>
   data-site = nombre del sitio (landing, blog, cms-landing...). */
(function () {
  var s = document.currentScript;
  if (!s) return;
  var api = new URL(s.src).origin + '/api/collect';
  var site = s.getAttribute('data-site') || location.hostname;
  function send() {
    var data = JSON.stringify({ site: site, path: location.pathname, ref: document.referrer });
    // text/plain evita la petición previa (preflight) de CORS
    var blob = new Blob([data], { type: 'text/plain' });
    if (!(navigator.sendBeacon && navigator.sendBeacon(api, blob))) {
      fetch(api, { method: 'POST', body: data, keepalive: true, headers: { 'Content-Type': 'text/plain' } });
    }
  }
  send();
  // Para páginas que cambian de ruta sin recargar
  var push = history.pushState;
  history.pushState = function () { push.apply(this, arguments); send(); };
  window.addEventListener('popstate', send);
})();
