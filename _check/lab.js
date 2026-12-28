// 화면 점검용. 앱(main)에는 들어가지 않는다.
var P = new URLSearchParams(location.search);
var W = +(P.get("w") || 393), H = +(P.get("h") || 852), TODAY = "2026-12-28";
function pad(n) { return (n < 10 ? "0" : "") + n; }
function add(k, n) { var p = k.split("-"), d = new Date(+p[0], +p[1] - 1, +p[2] + n); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
function fixture() {
  var s = { v: {}, w: {}, cn: {}, hist: {}, plan: { day: "점심 먹고 나서 연구실 자리에서", night: "" }, rest: {}, q: { d: {}, typ: {}, log: {} }, f: { from: "2026-12-22", d: {}, m: {}, log: {}, c: [] }, a: {},
    sp: { from: "2026-12-24", d: {}, log: {} }, di: { from: "2026-12-24", h: {}, w: {}, log: {} }, li: { from: "2026-12-24", h: {}, w: {}, log: {} }, seeded: true, lastBackup: "2026-12-18" };
  var wr = [9, 12, 7, 14, 11, 8, 6, 10, 13, 5, 7, 9, 4, 11, 8, 6, 12, 3, 7, 5, 9, 6, 4, 8];
  for (var n = 1; n <= 24; n++) {
    var at = add("2026-12-01", n - 1 + Math.floor(n / 8)), v = { learn: at, wrong: wr[n - 1] };
    [1, 3, 7].forEach(function (k) { if (n + k < 25 && !(n === 17 && k === 7) && !(n === 20 && k === 3)) v["r" + k] = add("2026-12-01", n + k - 1 + Math.floor((n + k) / 8)); });
    s.v[n] = v; s.hist[at] = n % 5 === 0 ? 1 : 2;
  }
  ["u1C1", "u1C2", "u1C3", "u1C4"].forEach(function (k) { s.w[k] = { done: "pre", min: null }; });
  s.w.u1C5 = { done: "2026-12-05", min: 14 }; s.w.u1D = { done: "2026-12-07", min: 12 };
  s.w.u2C1 = { done: "2026-12-10", min: 9 }; s.w.u2C2 = { done: "2026-12-12", min: 7 }; s.w.u2C3 = { done: "2026-12-14", min: 11 }; s.w.u2C4 = { done: "2026-12-15", min: 5 }; s.w.u2C5 = { done: "2026-12-16", min: 10 }; s.w.u2D = { done: "2026-12-18", min: 26 };
  s.w.u3C1 = { done: "2026-12-20", min: 8 }; s.w.u3C2 = { done: "2026-12-22", min: 6 };
  return s;
}
var SEED = P.get("empty") ? "" : fixture();
function shim(hour) {
  return "<script>(function(){var R=Date,t=new R(2026,11,28," + hour + ",10,0).getTime(),o=t-R.now();function D(){if(!(this instanceof D))return new R(R.now()+o).toString();var a=arguments;return a.length?new (Function.prototype.bind.apply(R,[null].concat([].slice.call(a))))():new R(R.now()+o)}D.prototype=R.prototype;D.now=function(){return R.now()+o};D.parse=R.parse;D.UTC=R.UTC;window.Date=D;var s=7;Math.random=function(){s=(s*16807)%2147483647;return s/2147483647};window.__err=[];window.addEventListener('error',function(e){__err.push(e.message)});" +
    (P.get("rm") ? "" : "") + "})()<\/script><style>::-webkit-scrollbar{width:0;height:0}</style>";
}
var base, vers = (P.get("v") || "").split(",");
function setBase(v) { base = v ? "https://raw.githack.com/choiwangyu2323232/ielts-routine/" + v + "/" : "../"; }
var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
async function open(hour, tweak) {
  var s = SEED ? JSON.parse(JSON.stringify(SEED)) : null;
  if (s && tweak) tweak(s);
  if (P.get("keep") === null) { if (s) localStorage.setItem("ielts-routine-v1", JSON.stringify(s)); else localStorage.removeItem("ielts-routine-v1"); }
  var html = await (await fetch(base + "index.html", { cache: "no-store" })).text();
  var abs = new URL(base, location.href).href;
  html = html.replace("<head>", '<head><base href="' + abs + '">' + shim(hour));
  var f = document.createElement("iframe"); f.width = W; f.height = H; f.srcdoc = html;
  var box = document.createElement("div"); box.className = "ph"; var cap = document.createElement("p"); box.append(f, cap); document.getElementById("row").append(box);
  await new Promise(function (r) { f.onload = r; });
  await f.contentDocument.fonts.ready; await sleep(150);
  return { f: f, w: f.contentWindow, d: f.contentDocument, cap: cap };
}
function $(x, s) { return x.d.querySelector(s); }
async function tap(x, s) { var e = typeof s === "string" ? $(x, s) : s; if (!e) throw new Error("없음: " + s); e.click(); await sleep(60); }
function type(x, s, t) { var e = $(x, s); e.value = t; e.dispatchEvent(new x.w.Event("input", { bubbles: true })); }
function curWord(x) { return $(x, ".qw").textContent; }
var S = {
  day: async function () { return open(10); },
  dayend: async function () { var x = await open(10); x.w.scrollTo(0, 560); return x; },
  night: async function () { return open(21); },
  nightopen: async function () { var x = await open(21); await tap(x, '#n-w .ntext'); return x; },
  nightrev: async function () { var x = await open(21); await tap(x, '#n-rev .ntext'); x.w.scrollTo(0, 420); return x; },
  done: async function () { return open(21, function (s) { s.v[25] = { learn: TODAY, wrong: 6 }; s.w.u3C3 = { done: TODAY, min: 9 }; s.f.log[TODAY] = { r: 1, s: 190 }; s.sp.log[TODAY] = 5; s.di.log[TODAY] = 8; s.li.log[TODAY] = 3; s.li.h = { 0: TODAY, 1: TODAY, 2: TODAY }; [[24, 1], [22, 3], [18, 7]].forEach(function (p) { s.v[p[0]]["r" + p[1]] = TODAY; }); s.v[17].r7 = TODAY; s.v[20].r3 = TODAY; }); },
  plan: async function () { var x = await open(10); await tap(x, "#planDay"); await sleep(80); return x; },
  late: async function () { return open(21, function (s) { [9, 10, 11, 12, 13, 14].forEach(function (n) { delete s.v[n].r7; delete s.v[n].r3; }); }).then(async function (x) { await tap(x, '#n-rev .ntext'); x.w.scrollTo(0, 500); return x; }); },
  rest: async function () { return open(10, function (s) { [9, 10, 11, 12, 13, 14].forEach(function (n) { delete s.v[n].r7; }); s.rest[TODAY] = true; }); },
  prog: async function () { var x = await open(10); await tap(x, '[data-tab="prog"]'); return x; },
  progday: async function () { var x = await open(10); await tap(x, '[data-tab="prog"]'); await tap(x, '[data-cell="17"]'); x.w.scrollTo(0, 260); return x; },
  progunit: async function () { var x = await open(10); await tap(x, '[data-tab="prog"]'); await tap(x, '[data-unit="2"]'); $(x, "#uList").scrollIntoView(); return x; },
  proguedit: async function () { var x = await open(10); await tap(x, '[data-tab="prog"]'); await tap(x, '[data-unit="2"]'); $(x, "#uEdit").scrollIntoView(); return x; },
  progpic: async function () { var x = await open(10); await tap(x, '[data-tab="prog"]'); $(x, "#picSum").scrollIntoView(); return x; },
  progend: async function () { var x = await open(10); await tap(x, '[data-tab="prog"]'); x.w.scrollTo(0, 99999); return x; },
  log: async function () { var x = await open(10); await tap(x, '[data-tab="log"]'); return x; },
  sort: async function () { var x = await open(10); await tap(x, '[data-q="go"]'); return x; },
  sort2: async function () { var x = await open(10); await tap(x, '[data-q="go"]'); await tap(x, '[data-q="dunno"]'); await sleep(300); return x; },
  half: async function () { return open(10, function (s) { s.q.typ["25-0"] = 1; s.q.typ["25-2"] = 1; s.q.d[25] = { s: "2".repeat(14) + "1".repeat(36), p: "1".repeat(7) + "0".repeat(43), w: "0".repeat(50) }; }); },
  pick: async function () { var x = await S.half(); await tap(x, '[data-q="go"]'); return x; },
  pickno: async function () { var x = await S.pick(); var w = curWord(x), D = x.w.WORDS[24], i = D.findIndex(function (y) { return y[0] === w; }); var b = [].find.call(x.d.querySelectorAll(".qopt"), function (o) { return +o.dataset.j !== i; }); await tap(x, b); return x; },
  toRecall: async function () { var x = await S.pick(), g = 0; while (!$(x, ".sheet") && g++ < 30) { var w = curWord(x), i = x.w.WORDS[24].findIndex(function (y) { return y[0] === w; }); await tap(x, '.qopt[data-j="' + i + '"]'); await tap(x, '[data-q="next"]'); } return x; },
  recall: async function () { return S.toRecall(); },
  recall2: async function () { var x = await S.toRecall(); await tap(x, '[data-q="reveal"]'); await sleep(300); return x; },
  toType: async function () { var x = await S.toRecall(), g = 0; while (!$(x, "#qtype") && !$(x, ".qend") && g++ < 40) { await tap(x, '[data-q="reveal"]'); await tap(x, '[data-q="good"]'); } return x; },
  type: async function () { return S.toType(); },
  typeno: async function () { var x = await S.toType(); if ($(x, "#qtype")) { type(x, "#qtype", "wrongg"); await tap(x, '[data-q="check"]'); } return x; },
  lessonend: async function () { var x = await S.toType(), g = 0; while (!$(x, ".qend") && g++ < 40) { var ko = $(x, ".qw.ko").textContent, w = x.w.WORDS[24].find(function (y) { return y[2] === ko; }); type(x, "#qtype", g === 1 ? "zzz" : w[0].replace(/\(.*?\)/g, "").trim()); await tap(x, '[data-q="check"]'); await tap(x, '[data-q="next"]'); } await sleep(100); return x; },
  list: async function () { var x = await S.half(); await tap(x, '[data-q="list"]'); return x; },
  fsee: async function () { var x = await open(21); await tap(x, '[data-q="f-go"]'); return x; },
  fpick: async function () { var x = await S.fsee(); await tap(x, '[data-q="f-next"]'); await tap(x, ".qopt[data-j='3']"); return x; },
  forder: async function () { var x = await S.fsee(), g = 0; while (!$(x, ".slot") && g++ < 9) { if ($(x, ".qopt")) await tap(x, ".qopt[data-j='0']"); await tap(x, '[data-q="f-next"]'); } await tap(x, ".pool .tile2"); await tap(x, ".pool button.tile2"); return x; },
  ftype: async function () { var x = await S.forder(), g = 0; while (!$(x, "#ftype") && g++ < 9) { if ($(x, '[data-q="f-idk"]')) await tap(x, '[data-q="f-idk"]'); await tap(x, '[data-q="f-next"]'); } return x; },
  ftypeno: async function () { var x = await S.ftype(); type(x, "#ftype", "I studys food science at the university"); await tap(x, '[data-q="f-check"]'); return x; },
  fend: async function () { var x = await S.ftype(), g = 0; while (!$(x, ".qend") && g++ < 30) { if ($(x, '[data-q="f-idk"]') && g < 3) await tap(x, '[data-q="f-idk"]'); else if ($(x, "#ftype")) { var ko = $(x, ".qw.ko").textContent, a = ""; x.w.FRAMES.forEach(function (f) { f.s.forEach(function (s) { if (s[1] === ko) a = s[0].replace(/\|/g, " "); }); }); type(x, "#ftype", a); await tap(x, '[data-q="f-check"]'); } else if ($(x, ".slot")) await tap(x, '[data-q="f-idk"]'); if ($(x, '[data-q="f-next"]')) await tap(x, '[data-q="f-next"]'); } return x; },
  spell: async function () { var x = await open(21); await tap(x, '[data-q="s-go"]'); return x; },
  spellno: async function () { var x = await S.spell(); type(x, "#stype", "acommodaton"); await tap(x, '[data-q="s-check"]'); return x; },
  dict: async function () { var x = await open(21); await tap(x, '[data-q="d-go"]'); await tap(x, '[data-q="d-hint"]'); return x; },
  dictno: async function () { var x = await S.dict(); type(x, "#dtype", "thier"); await tap(x, '[data-q="d-check"]'); return x; },
  listen: async function () { var x = await open(21); await tap(x, '[data-q="l-go"]'); return x; },
  listenno: async function () { var x = await S.listen(); await tap(x, ".qopt[data-j='4']"); await tap(x, '[data-q="l-open"]'); return x; },
  sheet: async function () { var x = await open(21); await tap(x, '#n-w [data-q="w-open"]'); return x; },
  sheetd: async function () { var x = await open(21, function (s) { ["u3C3", "u3C4", "u3D"].forEach(function (k) { s.w[k] = { done: "2026-12-26", min: 9 }; }); ["u4C1", "u4C2", "u4C3", "u4C4", "u4C5", "u4D"].forEach(function (k) { s.w[k] = { done: "2026-12-27", min: 9 }; }); }); await tap(x, '#n-w [data-q="w-open"]'); return x; },
  sheetend: async function () { var x = await S.sheet(); type(x, '[data-ans="e"]', "The number of farmland birds fell from 110,000 to 56,000."); await tap(x, '[data-q="w-done"]'); return x; },
  timer: async function () { return open(21, function (s) { s.sw = { key: "u3D", start: new Date(2026, 11, 28, 21, 2, 30).getTime(), acc: 0, paused: false, big: true }; }); },
  timerover: async function () { return open(21, function (s) { s.sw = { key: "u3D", start: new Date(2026, 11, 28, 20, 50, 0).getTime(), acc: 0, paused: true, big: true }; s.sw.acc = 20 * 60000; }); },
  timerarm: async function () { var x = await S.timer(); x.w.setTimeout = function () {}; await tap(x, "#tvCancel"); return x; },
  miniarm: async function () { var x = await S.timermini(); x.w.setTimeout = function () {}; await tap(x, "#tCancel"); x.w.scrollTo(0, 300); return x; },
  listarm: async function () { var x = await S.half(); await tap(x, '[data-q="list"]'); await tap(x, '[data-q="resort"]'); x.d.getElementById("qview").scrollTop = 99999; return x; },
  timermini: async function () { return open(21, function (s) { s.sw = { key: "u3D", start: new Date(2026, 11, 28, 21, 2, 30).getTime(), acc: 0, paused: false, big: false }; }); }
};
// ----- 재기 -----
function lum(c) { var a = c.map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * a[0] + .7152 * a[1] + .0722 * a[2]; }
function rgb(s) { var m = s.match(/[\d.]+/g); if (!m) return [0, 0, 0, 0]; m = m.map(Number); if (/color\(srgb/.test(s)) m = m.map(function (v, i) { return i < 3 ? v * 255 : v; }); return [m[0], m[1], m[2], m[3] === undefined ? 1 : m[3]]; }
function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
function bgOf(w, e) { while (e) { var c = rgb(w.getComputedStyle(e).backgroundColor); if (c[3] > .5) return c; e = e.parentElement; } return [255, 255, 255, 1]; }
function audit(x) {
  var out = [], w = x.w, root = !$(x, "#qview").hidden ? $(x, "#qview") : !$(x, "#tview").hidden ? $(x, "#tview") : x.d.body, seen = {};
  var add = function (k, e, t) { var n = k + " " + (e.className && typeof e.className === "string" ? "." + e.className.split(" ").join(".") : e.id ? "#" + e.id : e.tagName) + " " + t; if (!seen[n]) { seen[n] = 1; out.push(n + " «" + (e.textContent || e.value || "").trim().slice(0, 18) + "»"); } };
  if (x.d.documentElement.scrollWidth > W || root.scrollWidth > W) out.push("가로 넘침 " + Math.max(x.d.documentElement.scrollWidth, root.scrollWidth));
  root.querySelectorAll("*").forEach(function (e) {
    var r = e.getBoundingClientRect(), c = w.getComputedStyle(e); if (!r.width || !r.height || c.visibility === "hidden") return;
    if (r.right > W + 1 && !e.closest(".wpic") && !e.closest("svg")) add("오른쪽 밖", e, Math.round(r.right));
    if (/^(BUTTON|INPUT|TEXTAREA|SUMMARY)$/.test(e.tagName) && e.type !== "checkbox") {
      if ((r.height < 44 || r.width < 44)) add("작음", e, Math.round(r.width) + "x" + Math.round(r.height));
      if (!(e.getAttribute("aria-label") || e.textContent.trim() || (e.labels && e.labels.length))) add("이름 없음", e, "");
    }
    if (/^(INPUT|TEXTAREA)$/.test(e.tagName) || (e.tagName === "BUTTON" && parseFloat(c.borderTopWidth) > 0 && !e.textContent.trim())) { var bw = parseFloat(c.borderBottomWidth); if (bw && !e.disabled) { var k = ratio(rgb(c.borderBottomColor), bgOf(w, e.parentElement)); if (k < 3) add("테두리 " + k.toFixed(2), e, ""); } }
    var own = [].some.call(e.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); });
    if (own && !e.closest("svg") && !e.closest('[aria-hidden="true"]')) {
      var fs = parseFloat(c.fontSize), big = fs >= 24 || (fs >= 18.66 && +c.fontWeight >= 700), k2 = ratio(rgb(c.color), bgOf(w, e));
      if (rgb(c.color)[3] > .5 && k2 < (big ? 3 : 4.5)) add("대비 " + k2.toFixed(2), e, fs + "px");
      if (fs < 12) add("작은 글자", e, fs + "px");
      if (e.scrollWidth > e.clientWidth + 1 && c.overflow !== "visible" && c.display !== "inline") add("잘린 글자", e, e.scrollWidth + ">" + e.clientWidth);
    }
  });
  if (w.__err && w.__err.length) out.push("오류 " + w.__err.join(" / "));
  return out;
}
window.run = async function () {
  var log = document.getElementById("out"), txt = "";
  for (var s of (P.get("s") || "day,night,prog").split(",")) {
    for (var v of vers) try { setBase(v); var x = await S[s](); x.cap.textContent = s + (v ? " · " + v.slice(0, 7) : ""); if (P.get("audit")) { txt += "\n## " + s + "\n" + audit(x).join("\n"); if (P.get("audit") === "only") x.f.parentNode.remove(); } if (window.probe && P.get("probe")) txt += "\n## " + s + "\n" + (await window.probe(x, s)); }
    catch (e) { txt += "\n## " + s + " 실패 " + e.message; }
  }
  log.textContent = txt; document.title = "ready";
};
run();
