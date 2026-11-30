/* Pretty Prints · Service Worker
 * Guarda la tienda para abrirla aunque falle la conexión.
 * Cambia CACHE_VERSION cada vez que modifiques index.html, style.css o script.js
 * para que los visitantes reciban la versión nueva.
 */
const CACHE_VERSION = 'pretty-prints-v3';

const APP_SHELL = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((claves) => Promise.all(
        claves.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // Solo guardamos archivos de tu propio sitio. La API de Apps Script (catálogo y pedidos),
  // las imágenes de Drive y las de Unsplash siempre van a la red.
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(request)
      .then((respuesta) => {
        const copia = respuesta.clone();
        caches.open(CACHE_VERSION).then((cache) => cache.put(request, copia));
        return respuesta;
      })
      .catch(() =>
        caches.match(request).then((guardada) => guardada || caches.match('./index.html'))
      )
  );
});
