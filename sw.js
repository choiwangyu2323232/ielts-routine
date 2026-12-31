// 오프라인에서도 열리도록 앱 파일을 저장해 둔다.
// 앱을 고칠 때마다 VERSION을 올리면 폰에 새 버전이 반영된다.
var VERSION = "v8-5";
var CACHE = "ielts-routine-" + VERSION;
// 발음 파일은 커서 따로 저장하고, 앱을 고쳐도 지우지 않는다. 발음을 다시 만들면 이 이름을 바꾼다.
var AUDIO = "ielts-audio-1";
var FILES = ["./", "index.html", "words.js", "frames.js", "spell.js", "listen.js", "village-pen3.js", "manifest.webmanifest", "pwa-192.png", "pwa-512.png", "pwa-maskable.png", "fonts/PretendardVariable.woff2",
  "img/meat.png", "img/museum.png", "img/spending.png", "img/sausage.png", "img/campus.png",
  "img/village-hill-things.webp", "img/village-hill-people.webp", "img/village-hill-things-night.webp", "img/village-hill-people-night.webp"];

// 새 버전을 깔 때는 브라우저가 잠시 들고 있던 옛 파일이 섞이지 않게 바뀌었는지 물어보고 받는다.
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES.map(function (f) { return new Request(f, { cache: "no-cache" }); })); }));
  self.skipWaiting();
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k.indexOf("ielts-") === 0 && k !== CACHE && k !== AUDIO; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

// 앱 화면은 인터넷이 되면 새로 받고, 안 되면 저장해 둔 것을 쓴다.
// 글꼴 같은 나머지는 저장해 둔 것을 먼저 쓴다.
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  if (e.request.mode === "navigate") {
    e.respondWith(
      fetch(e.request).then(function (r) {
        var copy = r.clone();
        caches.open(CACHE).then(function (c) { c.put("./", copy); });
        return r;
      }).catch(function () { return caches.match("./"); })
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(function (hit) {
      return hit || fetch(e.request).then(function (r) {
        if (r.ok || r.type === "opaque") {
          var copy = r.clone();
          caches.open(e.request.url.indexOf("/audio/") >= 0 ? AUDIO : CACHE).then(function (c) { c.put(e.request, copy); });
        }
        return r;
      });
    })
  );
});
