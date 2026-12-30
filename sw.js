'use strict';
const CACHE = 'butce-defterim-ios-v2';
const BASE = new URL('./', self.location.href);
const INDEX = new URL('index.html', BASE).href;
const ASSETS = ['index.html','sync.js','manifest.webmanifest','apple-touch-icon.png','icon-192.png','icon-512.png'].map(path => new URL(path, BASE).href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k=>k.startsWith('butce-defterim-ios-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request=event.request, url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==BASE.origin||!url.pathname.startsWith(BASE.pathname)) return;
  if(request.mode==='navigate'){
    event.respondWith(fetch(request).then(response=>{
      if(!response.ok) throw Error('not available');
      return response;
    }).catch(()=>caches.match(INDEX)));
  } else if(ASSETS.includes(url.href)){
    event.respondWith(caches.match(request).then(cached=>cached||fetch(request)));
  }
});
