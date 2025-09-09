
self.addEventListener('install', e=>{ self.skipWaiting(); });
self.addEventListener('activate', e=>{ clients.claim(); });
// Simple offline fallback
self.addEventListener('fetch', e=>{
  e.respondWith(
    fetch(e.request).catch(()=> new Response('<h1 style="font-family:sans-serif">Sin conexión</h1><p>Revisa tu internet e intenta de nuevo.</p>', {headers:{'Content-Type':'text/html'}}))
  );
});
