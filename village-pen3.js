/* 작은 마을: 공부한 만큼 자라는 움직이는 그림.
   앱의 굵은 검은 줄 위에 선 옆모습이고, 색은 앱처럼 흰색과 먹, 빨강 하나다(밤에는 창과 별만 밝다).
   그림은 KayKit(Kay Lousberg)의 CC0 모형에 펜 선을 입힌 것이다. 이 파일은 값을 받아 그리기만 하고 아무것도 저장하지 않는다. */
function mountScene(el, first, art) {
  "use strict";
  // 단위 하나가 그림에서는 120칸. 칸 높이 4.9, 마을 반쪽 폭 9.6, 줄 아래로 .36, 모닥불 자리 PY
  var A = art.atlas, IMG = art.img, U = 120, H = 4.9, HALF = 9.6, BOT = -.36, PY = -.14;
  var st = {}, cv = document.createElement("canvas"), g = cv.getContext("2d"), W = 0, HH = 0, k = 1, D = 1, cam = 0, camV = 0, T = 0, dead = false, raf = 0, rest = 0, last = 0, acc = 0;
  cv.style.cssText = "display:block;width:100%;height:100%;touch-action:pan-y;cursor:pointer"; el.appendChild(cv);
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(n) { var s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }

  // ----- 마을 자리: [이름, 그림, x, y, 생기는 DAY]. y가 .9보다 크면 뒷줄이라 옅게 그린다 -----
  var CHIM = { homeA: [-.21, 2.05], homeA2: [.12, 1.68], homeB: [.52, 2.72], homeB2: [.07, 2.74], smith: [.4, 1.52] };
  var LOTS = [
    ["tent", "tent", -1.55, .3, 1], ["well", "well", 1.36, .3, 3], ["home1", "homeA", -3.3, .35, 6], ["home2", "homeB", 3.22, .35, 11], ["market", "market", -5.95, .35, 16],
    ["mill", "mill", -2.1, 1.6, 21], ["home3", "homeA2", -.45, 1.5, 26, .84], ["tavern", "tavern", 5.75, .35, 31], ["smith", "smith", 8.15, .35, 36], ["church", "church", -4.65, 1.55, 41],
    ["home4", "homeB2", 4.35, 1.55, 46], ["lumber", "lumber", -8.05, 1.5, 51], ["tower", "tower", 6.85, 1.55, 58], ["castle", "castle", 1.02, 2.4, 66, .86]
  ];
  // 집이 서면 딸려 오는 살림: [집, 그림, x, y, 크기]. 새 기준은 없고 집이 생길 때 같이 생긴다
  var YARD = [["tent", "bench", -1.6, .24, .8], ["home1", "bush", -2.72, .22, .75], ["home1", "bush", -3.92, .22, .75], ["home1", "fence", -4.72, .3, .52], ["home2", "bush", 2.36, .22, .75], ["home2", "fence", 4.72, .3, .52], ["home2", "fence", 5.19, .3, .52], ["market", "bush", -4.42, .22, .75], ["tavern", "bench", 4.85, .22, .8], ["tavern", "bush", 6.55, .22, .75], ["smith", "stone", 9.15, .2, .8], ["church", "fence", -3.75, 1, .5], ["church", "bush", -5.4, 1, .75], ["home4", "bush", 5.0, 1, .75], ["lumber", "logs", -7.0, .95, 1], ["tower", "fence", 7.75, 1, .5]];
  // 가로등은 노을부터 켜진다. 줄: [집, 왼쪽 x, 높이, 오른쪽 x, 높이, 무엇]
  var LAMP = [["well", -.8], ["home2", 4.42], ["market", -4.62], ["tavern", 7.05], ["smith", 9.3]];
  var LINE = [["home1", -2.3, 1.0, -1.55, 1.12, "f"], ["home2", 4.42, .84, 5.25, .62, "c"], ["market", -4.62, .84, -5.6, 1.12, "f"], ["tavern", 7.05, .84, 6.5, 1.3, "f"]];
  var FLAG = { castle: [-.02, 3.01], tower: [0, 2.98] };
  // 라이팅 Unit을 하나 끝낼 때마다 하나씩
  var DECO = [["treeB", 4.28, .5, .8], ["barrel", -2.28, .1, 1], ["treeA", -4.48, .5, .85], ["crate", 1.98, .1, 1], ["sack", -4.3, .05, 1], ["cart", 4.3, .1, 1], ["treeB", -7.55, .4, .85], ["bucket", 1.05, .1, 1], ["crate2", -4.75, .1, 1], ["barrel", 6.75, .1, 1], ["stone", 6.95, .1, 1], ["treeA", 9.3, .9, .9], ["sack", 2.2, .05, 1], ["crate", 6.5, .15, 1], ["treeB", -5.75, 1.2, .8], ["cart", -7.4, .1, 1]];
  var WHO = ["mage", "bear", "hood", "rogue", "blond", "beard", "mage2", "knight"];
  // 앉는 자리와 저마다 하는 일
  var SEAT = [[-.62, -.14], [.66, -.16], [-1.28, -.2], [1.3, -.2], [-1.95, -.1], [1.95, -.12]];
  var WORK = { mage: [[-.62, -.14, "sit"], [2.45, -.1, "act"], [-6.4, -.1, "act"]], bear: [[-2.5, -.05, "act"], [7.6, -.05, "act"]], hood: [[1.4, .0, "act"], [-4.1, -.1, "act"], [4.5, -.1, "act"]], rogue: [[-3.0, .05, "act"], [2.1, -.1, "act"], [-5.5, .0, "act"]], blond: [[3.3, .0, "act"], [-4.9, -.05, "act"], [6.2, -.05, "act"]], beard: [[-3.7, -.1, "act"], [5.2, -.1, "act"]], mage2: [[-2.0, -.15, "act"], [1.3, -.2, "sit"], [-6.9, -.1, "act"]], knight: [[2.8, -.15, "act"], [-1.4, .0, "act"], [5.8, -.15, "act"]] };
  var SPOT = [[-7.2, -.1, "act"], [-5.6, -.05, "act"], [-4.3, -.1, "act"], [-3.6, .0, "act"], [-2.5, -.05, "act"], [2.45, -.1, "act"], [2.9, -.2, "act"], [4.6, -.1, "act"], [6.3, -.05, "act"], [7.3, -.1, "act"]];
  var SAY = ["Hi!", "Hello!", "Well done!", "Nice!", "Tea?", "Lovely!", "Good day!", "Cheers!"], SAYN = ["Good evening!", "Cosy!", "Well done!", "Sleep well!", "Hello!"];
  function road(x) { return -.24 + .1 * Math.sin(x * 1.7); }
  // 앞뒤 자리 y를 굵은 줄에서 얼마나 올려 그릴지로: 길(-.45~.2), 앞줄 집, 뒷줄 집
  function off(y) { return y <= .2 ? Math.max(0, y + .45) * .56 : y < .9 ? .4 : y < 2 ? .6 : .98; }

  // ----- 하늘: 아침 6시, 낮 10시, 노을 17시, 밤 19시. 바탕, 먹, 언덕, 옅은 선, 연기 속 -----
  var PEN = {
    morning: { smoke: "#8f8f9b", bg: "#ffffff", ink: "#16161a", hill: "#f4f4f6", soft: "#c9c9d1", fill: "#ffffff", sun: [.3, .625, .115], glow: "#ffd6d1", line: "#b4b4be", dirt: "#ffffff" },
    day: { smoke: "#8f8f9b", bg: "#ffffff", ink: "#16161a", hill: "#f4f4f6", soft: "#c9c9d1", fill: "#ffffff", sun: [.4, .15, .055], line: "#b4b4be", dirt: "#ffffff" },
    dusk: { smoke: "#a9676c", bg: "#ffe1e3", ink: "#16161a", hill: "#ffcfd2", soft: "#e9a3a8", fill: "#ffffff", sun: [.7, .6, .125], glow: "#ffc9cc", lamp: 1, line: "#d98f95", dirt: "#ffeced" },
    night: { smoke: "#a2a2b0", bg: "#16161a", ink: "#f0f0f4", hill: "#212127", soft: "#4a4a55", fill: "#2c2c34", moon: 1, lamp: 1, glow: "#262630", line: "#5d5d6b", dirt: "#1b1b20" }
  };
  function sky() { var h = st.hour; return h >= 6 && h < 10 ? "morning" : h >= 10 && h < 17 ? "day" : h >= 17 && h < 19 ? "dusk" : "night"; }
  function pen() { return PEN[sky()]; }
  var FI0 = null, FI = IMG;   // 지금 하늘에 맞는 낮 그림이나 밤 그림

  var things = [], folk = [], bits = [], smoke = [], wob = {}, clouds = [], party = 0, partyT = 0, hold = null, pan = null, stars = [];
  for (var i = 0; i < 46; i++) stars.push([hash(i * 3.1), hash(i * 7.7) * .34, .5 + hash(i) * 1.1, hash(i * 5.3) * 6]);
  for (i = 0; i < 5; i++) clouds.push({ x: -7 + i * 3.1 + hash(i) * 1.2, y: 3.55 + hash(i + 9) * .75, s: .42 + hash(i + 4) * .4, v: .035 + hash(i + 2) * .04, n: i % 2 ? "cloud_small" : "cloud_big" });

  var flock = [[0, 0, 0], [-13, 6, 1], [-15, -7, 2], [-27, 12, 3], [-29, -13, 4]];
  function put(name, x, y, s, id, born) { things.push({ n: name, x: x, y: y, s: s || 1, id: id || name + x, t: born ? 0 : 9, lot: null }); return things[things.length - 1]; }
  function build(grow) {
    var had = {}; things.forEach(function (o) { had[o.id] = 1; }); things = [];
    function add(n, x, y, s, id) { return put(n, x, y, s, id, grow && !had[id]); }
    add("logs", -1.12, .02, .8, "logs"); add("pit", 0, PY, 1, "pit");
    var next = null;
    LOTS.forEach(function (l) { if (st.day >= l[4]) { var o = add(l[1], l[2], l[3], l[5] || 1, l[0]); o.lot = l; } else if (!next) next = l; });
    if (next && next[4] > 3 && next[4] - st.day <= 3) add("build", next[2], next[3], 1, "site");
    YARD.forEach(function (d, i) { if (things.some(function (o) { return o.id === d[0]; })) add(d[1], d[2], d[3], d[4], "yard" + i); });
    DECO.slice(0, st.units).forEach(function (d, i) { add(d[0], d[1], d[2], d[3], "deco" + i); });
    things.forEach(function (o) { if (o.t === 0) for (var i = 0; i < 10; i++) dust(o.x + rnd(-.6, .6), o.y - .1); });
    var n = Math.min(WHO.length, 3 + Math.floor(st.studyDays / 6));
    while (folk.length < n) { var w = WHO[folk.length], s = SEAT[folk.length % SEAT.length], f = { w: w, x: s[0], y: s[1], z: 0, vz: 0, d: s[0] < 0 ? 1 : -1, m: "sit", f: rnd(0, 4), left: rnd(1, 5), way: [], then: null, say: null, sayT: 0, a: 1, up: 0 };
      if (grow) { f.x = HALF * (Math.random() < .5 ? -1 : 1) * .92; f.y = road(f.x); f.m = "idle"; f.left = 0; } folk.push(f); }
    if (!grow) { var P = folk.map(function (f, i) { return i; }).sort(function () { return Math.random() - .5; }); folk.forEach(function (f, i) { f.x = -reach() + 2 * reach() * (P[i] + .5) / n + rnd(-.12, .12); if (Math.abs(f.x) < .62) f.x = f.x < 0 ? -.62 : .66; f.y = road(f.x); f.m = Math.abs(f.x) < .7 ? "sit" : "idle"; f.d = f.x < 0 ? 1 : -1; f.left = rnd(0, 4); }); }
    folk.length = n;
  }
  var DOOR = [["home1", -3.07, .02], ["home2", 3.4, .3], ["tavern", 5.44, .2]];   // 드나드는 문: 집, x, 계단 높이
  function has(id) { return things.some(function (o) { return o.id === id; }); }
  function dust(x, y) { smoke.push({ x: x, y: y, z: .05, vx: rnd(-.25, .25), vz: rnd(.1, .4), r: rnd(.08, .16), t: 0, L: rnd(.6, 1) }); }

  // ----- 주민 -----
  function go(f, x, y, then) {   // 길로 나가서, 길을 따라 걷고, 자리로 들어간다
    f.way = [[f.x, road(f.x)], [x, road(x)], [x, y]]; if (Math.abs(f.x - x) < .5) f.way = [[x, y]]; else if (f.x * x < 0) { var s = f.x < 0 ? 1 : -1; f.way.splice(1, 0, [-.75 * s, road(0)], [-.25 * s, .19], [.25 * s, .19], [.75 * s, road(0)]); if (Math.abs(f.x) < .8) f.way.splice(0, 2); if (Math.abs(x) < .8) f.way.splice(f.way.length - 3, 2, [x, road(x)]); } f.then = then || null; f.m = "walk";
  }
  function reach() { return st.day < 16 ? 3.4 : st.day < 36 ? 4.6 : 5.6; }   // 마을이 작을 때는 보이는 데서 논다
  // 저마다 왼쪽 이웃과 오른쪽 이웃 사이에서만 오간다. 그래서 여덟이 되어도 서로 가리지 않는다
  function goal(o) { return o.way.length ? o.way[o.way.length - 1][0] : o.x; }
  function span(x, f) { var lo = -reach(), hi = reach(), G = .62; folk.forEach(function (o) { if (o === f || o.m === "in") return; var a = Math.min(o.x, goal(o)), b = Math.max(o.x, goal(o)); if (o.x < x || o.x === x && folk.indexOf(o) < folk.indexOf(f)) lo = Math.max(lo, b + G); else hi = Math.min(hi, a - G); }); return [lo, hi]; }
  function decide(f) {
    var night = pen().lamp, r = Math.random(), S, i, x, n, d, free;
    if (party > 0) { free = folk.slice().sort(function (a, b) { return a.x - b.x; }).indexOf(f); go(f, folk.length < 2 ? .7 : (x = -2.3 + 4.6 * free / (folk.length - 1), Math.abs(x) < .4 ? x < 0 ? -.4 : .4 : x), free % 2 ? -.4 : -.02, "cheer"); return; }
    if (f.m === "in") {   // 나올 때: 비어 있는 문을 골라서
      free = DOOR.filter(function (d) { S = span(d[1], f); return has(d[0]) && Math.abs(d[1]) < reach() && S[0] <= d[1] && S[1] >= d[1]; });
      if (!free.length) { f.left = 1; return; } f.door = pick(free); f.x = f.door[1]; f.up = f.door[2]; f.m = "idle";
    }
    f.seat = null; if (folk.filter(function (o) { return o.way.length; }).length > 2) { f.left = rnd(.8, 2.4); return; }
    S = span(f.x, f); function ok(x) { return x >= S[0] && x <= S[1]; }
    if (S[1] < S[0]) {   // 끼었으면(집어서 내려놓았을 때) 가장 빈 데로 나간다
      for (i = f.x, d = -1, n = 0; n < 12; n++) { x = rnd(-1, 1) * reach(); r = 9; folk.forEach(function (o) { if (o !== f && o.m !== "in") r = Math.min(r, Math.abs(goal(o) - x)); }); if (r > d && Math.abs(x) > .5) { d = r; i = x; } }
      go(f, i, rnd(-.42, .06), "idle"); return;
    }
    if (r < (night ? .5 : .16)) { free = SEAT.filter(function (a) { return ok(a[0]) && Math.abs(a[0] - f.x) > .05; }); if (free.length) { i = pick(free); f.seat = i; go(f, i[0], i[1], "sit"); return; } }
    if (r > .72 && r < .9) { free = DOOR.filter(function (a) { return has(a[0]) && ok(a[1]) && !folk.some(function (o) { return o.door === a && o !== f; }); }); if (free.length && folk.filter(function (o) { return o.m === "in" || o.then === "in"; }).length < 2) { f.door = pick(free); go(f, f.door[1], .3, "in"); return; } }
    if (r < .66) { free = WORK[f.w].concat(SPOT).filter(function (a) { return ok(a[0]) && Math.abs(a[0] - f.x) > .3; }); if (free.length) { i = pick(free); go(f, i[0], i[1], i[2]); return; } }
    x = rnd(S[0], S[1]); if (Math.abs(x) < .5) x = ok(x < 0 ? -.55 : .55) ? (x < 0 ? -.55 : .55) : f.x; go(f, x, rnd(-.42, .06), "idle");
  }
  function hop(f, say) { if (f === (hold && hold.f)) return; f.way = []; f.then = null; f.m = "cheer"; f.f = 0; f.left = 1.15; f.vz = Math.max(f.vz, 2.3); heart(f.x, f.y, .85); if (say) { f.say = say; f.sm = 0; f.sayT = 1.8; } }
  function heart(x, y, z) { bits.push({ k: "h", x: x, y: y, z: z, vx: rnd(-.15, .15), vz: rnd(.45, .7), t: 0, L: 1.3, r: rnd(.07, .1) }); }
  function spark(x, z, col, n, v) { for (var i = 0; i < n; i++) { var a = i / n * 6.283 + rnd(-.1, .1), q = v * rnd(.55, 1); bits.push({ k: "s", x: x, y: 5, z: z, vx: Math.cos(a) * q, vz: Math.sin(a) * q, t: 0, L: rnd(.8, 1.4), r: rnd(.025, .045), c: col }); } }
  function paper(n) { for (var i = 0; i < n; i++) bits.push({ k: "p", x: cam + rnd(-3.8, 3.8), y: -1, z: rnd(4.4, 6.4), vx: rnd(-.3, .3), vz: rnd(-1.5, -.8), t: 0, L: 5, r: rnd(.05, .08), c: pick(["#ff4b55", "#ff4b55", pen().ink, "#b9b9c4"]), w: rnd(0, 6) }); }

  // ----- 고양이 한 마리와 참새 셋 -----
  var cat = { x: 2.6, y: .08, d: -1, m: "sit", t: 3, w: 0 }, wrens = [[-2.6, 0], [-2.25, 1], [3.6, 2]].map(function (a) { return { x: a[0], y: .02 - .08 * a[1], z: 0, m: "peck", t: a[1], d: 1, vx: 0 }; });
  function pets(dt) {
    var f;
    cat.t -= dt; if (cat.m === "walk") { cat.w += dt; cat.x += cat.d * .42 * dt; if (Math.abs(cat.x) > reach()) cat.d = cat.x > 0 ? -1 : 1; }
    f = folk.some(function (o) { return o.m !== "in" && Math.abs(o.x - cat.x) < .42; }); if (f && cat.m === "sit") cat.t = Math.min(cat.t, .2); if (f && cat.m === "walk" && cat.t < 0) cat.t = .2;   // 주민 앞에는 앉지 않는다
    if (cat.t < 0) { if (cat.m === "walk") { cat.m = "sit"; cat.t = rnd(4, 10); } else { cat.m = "walk"; cat.t = rnd(2, 6); cat.d = Math.random() < .5 ? -1 : 1; } }
    var night = !!pen().moon;
    wrens.forEach(function (b, i) {
      b.t -= dt;
      if (b.m === "peck") { if (b.vx) { b.x += b.vx * dt; b.z = Math.max(0, b.z + (b.hv -= 7 * dt) * dt); if (!b.z) b.vx = 0; } else if (b.t < 0) { b.t = rnd(.5, 2); if (Math.random() < .6) { b.d = Math.random() < .5 ? -1 : 1; b.vx = b.d * .35; b.hv = .75; b.z = .01; } }
        if (night || folk.some(function (f) { return f.m === "walk" && Math.abs(f.x - b.x) < .32; }) || Math.abs(cat.x - b.x) < .45 && cat.m === "walk") scare(b); }
      else if (b.m === "fly") { b.x += b.vx * dt; b.z += 1.5 * dt; if (b.z > 5) { b.m = "gone"; b.t = rnd(4, 9); } }
      else if (b.m === "gone") { if (b.t < 0 && !night) { b.m = "land"; b.to = rnd(-1, 1) * Math.min(3.6, reach()) + cam * .8; b.d = Math.random() < .5 ? -1 : 1; b.z = 2.6; b.x = b.to - b.d * 2.6; b.vx = b.d * 1.3; } }
      else { b.x += b.vx * dt; b.z = Math.max(0, b.z - 1.3 * dt); if (!b.z) { b.m = "peck"; b.vx = 0; b.t = 1; } }
    });
  }
  function scare(b) { b.m = "fly"; b.d = Math.random() < .5 ? -1 : 1; b.vx = b.d * rnd(.8, 1.4); b.z = Math.max(b.z, .05); }
  function step(dt) {
    T += dt; var i, f, p, d, q; pets(dt);
    if (!pan && Math.abs(camV) > .01) { cam += camV * dt; camV *= Math.pow(.04, dt); } clampCam();
    clouds.forEach(function (c) { c.x += c.v * dt; if (c.x > HALF + 1.4) c.x = -HALF - 1.4; });
    things.forEach(function (o) { o.t += dt; var c = CHIM[o.n]; if (c && o.t > 1 && Math.random() < dt * 2.4) smoke.push({ x: o.x + c[0], y: o.y, z: c[1], vx: rnd(.07, .11), vz: rnd(.2, .25), r: rnd(.035, .07), t: 0, L: rnd(1.9, 2.7) }); if (wob[o.id]) { wob[o.id] -= dt; if (wob[o.id] <= 0) delete wob[o.id]; } });
    if (Math.random() < dt * 5) bits.push({ k: "s", x: rnd(-.09, .09), y: PY, z: rnd(.3, .55), vx: rnd(-.12, .16), vz: rnd(.55, .95), t: 0, L: rnd(.6, 1.2), r: rnd(.012, .024), c: pen().moon ? "#ffcd60" : "#ff4b55" });
    if (party > 0) { party -= dt; partyT -= dt; if (partyT <= 0) { partyT = .55; if (pen().lamp) { spark(cam + rnd(-2.6, 2.6), rnd(2.5, 3.8), pick(["#ff4b55", pen().moon ? "#f0f0f4" : "#ffffff", "#ff9aa0"]), 26, 1.5); } else paper(14); } }
    for (i = 0; i < folk.length; i++) {
      f = folk[i]; f.f += dt; if (f.sayT > 0) f.sayT -= dt; if (f.m !== "in" && f.then !== "in") f.door = null;
      f.a = cl(f.a + (f.m === "in" ? -3 : 4) * dt, 0, 1); f.up = f.m === "in" ? f.up : f.then === "in" && f.way.length === 1 ? f.door[2] * cl(1 - (f.way[0][1] - f.y) / .45, 0, 1) : Math.max(0, f.up - .9 * dt);
      if (hold && hold.f === f && hold.on) { f.m = "held"; continue; }
      if (f.z > 0 || f.vz > 0) { f.vz -= 9 * dt; f.z += f.vz * dt; if (f.z <= 0) { if (f.vz < -3.4) { dust(f.x - .1, f.y); dust(f.x + .1, f.y); } f.z = 0; f.vz = 0; if (f.m === "held") { f.m = "cheer"; f.f = 0; f.left = .9; } } if (f.m === "held") continue; }
      if (f.way.length) {
        p = f.way[0]; d = Math.hypot(p[0] - f.x, p[1] - f.y); q = .8 * dt;
        if (d <= q) { f.x = p[0]; f.y = p[1]; f.way.shift(); if (!f.way.length) { f.m = f.then || "idle"; f.then = null; f.f = 0; f.left = f.m === "in" ? rnd(4, 9) : f.m === "sit" ? rnd(7, 14) : f.m === "act" ? rnd(4, 8) : f.m === "cheer" ? rnd(1.5, 3) : rnd(1.5, 4); if (f.m === "sit" || f.m === "act") f.d = f.m === "sit" ? (f.x < 0 ? 1 : -1) : f.d; } }
        else { f.x += (p[0] - f.x) / d * q; f.y += (p[1] - f.y) / d * q; if (Math.abs(p[0] - f.x) > .05) f.d = p[0] > f.x ? 1 : -1; }
      } else {
        f.left -= dt;
        if (f.m !== "in" && f.m !== "cheer" && f.left > .3 && folk.some(function (o) { return o !== f && o.m !== "in" && !o.way.length && Math.abs(o.x - f.x) < .45 && o.x <= f.x; })) f.left = .3;   // 겹쳐 놓였으면 한 사람이 비킨다
        if (f.m === "idle" && f.left < 1.5 && !f.met) { q = folk.filter(function (o) { return o !== f && o.m === "idle" && Math.abs(o.x - f.x) < 1.1 && Math.abs(o.x - f.x) > .5; })[0]; if (q) { f.d = q.x > f.x ? 1 : -1; q.d = -f.d; f.left = q.left = 3; f.met = q.met = 1; f.say = pick(["Hi!", "Tea?", "Nice!", "Oh!"]); f.sm = 1; f.sayT = 1.5; } }
        if (f.m === "cheer" && party > 0 && f.z === 0 && Math.random() < dt * 2.4) f.vz = 2;
        if (f.left <= 0) { f.met = 0; decide(f); if (!f.way.length && f.left <= 0) f.left = rnd(1, 3); }
      }
    }
    for (i = smoke.length - 1; i >= 0; i--) { p = smoke[i]; p.t += dt; p.x += p.vx * dt; p.z += p.vz * dt; if (p.t > p.L) smoke.splice(i, 1); }
    for (i = bits.length - 1; i >= 0; i--) { p = bits[i]; p.t += dt; p.x += p.vx * dt; p.z += p.vz * dt; if (p.k === "s") { p.vz -= .9 * dt; p.vx *= .985; } if (p.k === "p") p.x += Math.sin(p.t * 3 + p.w) * .3 * dt; if (p.t > p.L || p.z < -.3) bits.splice(i, 1); }
  }

  // ----- 그리기 -----
  function sx(x) { return (x - cam) * k + W / 2; }
  function sy(y, z) { return HH - (off(y) + (z || 0) - BOT) * k; }
  function spr(n, X, Y, s, flip, sq, soft) {
    var a = A[n]; if (!a) return; if (soft) a = [0, 0, 0, a[3], a[4], a[5], a[6]]; var im = soft ? pale(n) : FI[a[0]], q = k / U * s, qy = q * (sq || 1), qx = q / (sq ? Math.sqrt(sq) : 1);
    if (flip) { g.save(); g.translate(X, 0); g.scale(-1, 1); g.drawImage(im, a[1], a[2], a[3], a[4], a[5] * qx, Y + a[6] * qy, a[3] * qx, a[4] * qy); g.restore(); }
    else g.drawImage(im, a[1], a[2], a[3], a[4], X + a[5] * qx, Y + a[6] * qy, a[3] * qx, a[4] * qy);
  }
  var FR = { walk: [8, 9], idle: [6, 4.5], cheer: [8, 8], sit: [4, 1.8], act: [8, 7], held: [2, 5] };
  function frame(f) { var n = FR[f.m] ? f.m : "idle", a = FR[n]; return "c_" + f.w + "_" + n + Math.floor(f.f * a[1]) % a[0]; }
  // 노을: 흰 벽까지 옅은 분홍으로 물들이고, 창에 불을 켠다(밤 그림의 노란 칸만 옮긴다). 처음 쓸 때 한 번만 만든다
  var TINT = {};
  function dusk(n) {
    if (TINT[n]) return TINT[n]; var im = IMG[n], c = document.createElement("canvas"), x = c.getContext("2d"), o, y, a, i; c.width = im.width; c.height = im.height; x.drawImage(im, 0, 0);
    x.globalCompositeOperation = "multiply"; x.fillStyle = n === "things" ? "#ffeae6" : "#fff4f1"; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = "destination-in"; x.drawImage(im, 0, 0);
    if (n === "things") try { o = document.createElement("canvas"); o.width = c.width; o.height = c.height; y = o.getContext("2d"); y.drawImage(IMG.things_n, 0, 0); a = y.getImageData(0, 0, c.width, c.height); for (i = 0; i < a.data.length; i += 4) if (a.data[i] < 215 || a.data[i + 1] < 165 || a.data[i + 2] > 170 || a.data[i + 1] > 226) a.data[i + 3] = 0; y.putImageData(a, 0, 0); x.globalCompositeOperation = "source-over"; x.drawImage(o, 0, 0); } catch (e) { }
    return TINT[n] = c;
  }
  // ----- 움직이지 않는 겹: 하늘마다 한 번만 그려 두고, 마을을 밀 때 par만큼만 따라 움직인다 -----
  var LAY = {};
  function lay(id, par, up, dn, paint, sig) {
    var m = Math.max(0, HALF - W / k / 2) * par * k, key = sky() + W + "x" + HH + "x" + D + (sig || ""), L = LAY[id], x, base = HH + BOT * k + 1.5, u;
    if (!L || L.key !== key) { L = LAY[id] = { key: key, c: L ? L.c : document.createElement("canvas") }; L.c.width = Math.ceil((W + 2 * m) * D); L.c.height = Math.ceil((up + dn) * D); x = L.c.getContext("2d"); x.setTransform(D, 0, 0, D, 0, 0); x.translate(W / 2 + m, up); x.lineCap = x.lineJoin = "round"; paint(x, W / 2 + m, pen()); }
    x = cl(Math.round((m + cam * par * k) * D), 0, Math.max(0, L.c.width - cv.width)); u = Math.min(cv.width, L.c.width); g.drawImage(L.c, x, 0, u, L.c.height, 0, Math.round((base - up) * D) / D, u / D, L.c.height / D);
  }
  // 멈춰 있는 집과 살림은 뒷줄, 앞줄 한 장씩에 모아 둔다. 새로 서거나 흔들리는 것만 따로 그린다
  function live(o) { return o.t < .7 || wob[o.id]; }
  function row(back) {
    var a = things.filter(function (o) { return (back ? o.y > .9 : o.y > .13 && o.y <= .9) && !live(o); }).sort(function (p, q) { return q.y - p.y; });
    if (!a.length) return; var top = 0; a.forEach(function (o) { top = Math.max(top, off(o.y) - A[o.n][6] / U * o.s); });
    lay(back ? "back" : "front", 1, (top + .15) * k, 2, function (x, R, P) {
      a.forEach(function (o) {
        var X = o.x * k, Y = -off(o.y) * k, e = A[o.n], q = k / U * o.s, i, x0 = X + e[7] * q, x1 = X + e[8] * q;
        if (o.n === "castle") { x.fillStyle = P.hill; x.strokeStyle = P.line; x.lineWidth = 1.1; x.beginPath(); x.moveTo(X - 1.55 * k, -.5 * k); x.quadraticCurveTo(X - .9 * k, Y + 1, X, Y - .02 * k); x.quadraticCurveTo(X + .9 * k, Y + 1, X + 1.55 * k, -.5 * k); x.fill(); x.stroke(); }
        if (o.lot && !back) { x.fillStyle = P.moon ? "rgba(0,0,0,.4)" : "rgba(22,22,26,.07)"; x.beginPath(); x.ellipse((x0 + x1) / 2 - 5, Y + 1.5, (x1 - x0) / 2 + 3, 3.4, 0, 0, 6.3); x.fill(); x.strokeStyle = P.line; x.lineWidth = 1; for (i = 0; i < 4; i++) seg(x, [x0 - 4 + i * 3.4, Y + 3.4, x0 - 1 + i * 3.4, Y - 1.6]); }   // 발치의 그늘
        stamp(x, o.n, X, Y, o.s);
        if (o.n === "castle") { veil(x, R, .1); stamp(x, "woodA", X - 1.02 * k, Y + .06 * k, .44); stamp(x, "woodB", X + 1.0 * k, Y + .08 * k, .4); x.strokeStyle = P.line; x.lineWidth = 1; for (i = -9; i < 10; i++) if (hash(i * 3.1) > .3) tuft(x, X + i * .1 * k, Y + (.03 + .05 * hash(i)) * k, 3, P.line, 1); }
      });
      if (back) veil(x, R, .26);
    }, a.map(function (o) { return o.id; }).join());
  }
  function veil(x, R, a) { x.globalCompositeOperation = "source-atop"; x.globalAlpha = a; x.fillStyle = pen().bg; x.fillRect(-R, -5 * k, 2 * R, 6 * k); x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; }
  // 뒷줄에서 움직이는 것(풍차 날개, 흔들리는 집)은 물들인 낱장을 한 번 만들어 쓴다
  var PALE = {};
  function pale(n) { var K = n + sky(), a = A[n], c = PALE[K], x; if (c) return c; c = PALE[K] = document.createElement("canvas"); c.width = a[3]; c.height = a[4]; x = c.getContext("2d"); x.drawImage(FI[a[0]], a[1], a[2], a[3], a[4], 0, 0, a[3], a[4]); x.globalCompositeOperation = "source-atop"; x.globalAlpha = .26; x.fillStyle = pen().bg; x.fillRect(0, 0, a[3], a[4]); return c; }
  var GLOW = null;
  function glow(X, Y, r, a, cut) {
    if (!GLOW) { GLOW = document.createElement("canvas"); GLOW.width = GLOW.height = 64; var x = GLOW.getContext("2d"), o = x.createRadialGradient(32, 32, 1, 32, 32, 32); o.addColorStop(0, "rgba(255,205,96,1)"); o.addColorStop(1, "rgba(255,205,96,0)"); x.fillStyle = o; x.fillRect(0, 0, 64, 64); }
    var h = cut ? Math.min(1, (cut - Y + r) / (2 * r)) : 1; g.globalAlpha = a; g.drawImage(GLOW, 0, 0, 64, 64 * h, X - r, Y - r, 2 * r, 2 * r * h); g.globalAlpha = 1;
  }
  function seg(x, a) { x.beginPath(); for (var i = 0; i < a.length; i += 2) if (i) x.lineTo(a[i], a[i + 1]); else x.moveTo(a[0], a[1]); x.stroke(); }
  // 먼 산: 능선, 능선에서 흘러내린 골, 왼쪽 비탈의 빗금, 눈 덮인 봉우리
  function peaks(x, R, P, n, wide, lo, hi, seed, a) {
    var q = k / 48.2, X, i, j, L = [], T = [], h, u, px, py, w;
    for (i = 0, X = -R - wide; X < R + wide * 2; i++) { h = (lo + (hi - lo) * hash(i * 3.7 + seed)) * q; T.push([X, h]); X += wide * q * (.75 + .6 * hash(i * 1.3 + seed)); }
    for (i = 0; i < T.length - 1; i++) { u = [T[i], [(T[i][0] + T[i + 1][0]) / 2 + (hash(i + seed) - .5) * 14 * q, Math.min(T[i][1], T[i + 1][1]) * (.42 + .2 * hash(i * 9 + seed))], T[i + 1]]; for (h = 0; h < 2; h++) for (j = 0; j < 7; j++) { w = j / 7; L.push(u[h][0] + (u[h + 1][0] - u[h][0]) * w, -(u[h][1] + (u[h + 1][1] - u[h][1]) * w) + (j ? (hash(i * 31 + h * 7 + j + seed) - .5) * 4.5 * q : 0)); } }
    x.globalAlpha = 1; x.fillStyle = P.bg; x.beginPath(); x.moveTo(L[0], 0); for (i = 0; i < L.length; i += 2) x.lineTo(L[i], L[i + 1]); x.lineTo(L[L.length - 2], 0); x.fill();
    x.globalAlpha = a; x.strokeStyle = P.line; x.lineWidth = 1.2; seg(x, L); x.lineWidth = .9;
    for (i = 0; i < L.length - 2; i += 2) if (L[i + 3] < L[i + 1]) for (j = 0; j < 3; j++) { w = j / 3; px = L[i] + (L[i + 2] - L[i]) * w; py = L[i + 1] + (L[i + 3] - L[i + 1]) * w; h = (5 + 13 * hash(i * 5 + j * 3 + seed)) * q; if (hash(i + j * 11 + seed) > .18) seg(x, [px + 1.5, py + 2.5, px + 1.5 + h * .5, py + 2.5 + h]); }
    T.forEach(function (t, n) {   // 봉우리에서 내려오는 골 두 줄과 눈 자락
      if (t[1] < (lo + hi) / 2 * q) return; var a = [t[0], -t[1]], X = t[0], Y = -t[1]; for (var j = 0; j < 6; j++) { X += (hash(n * 5 + j + seed) - .32) * 9 * q; Y += t[1] * .11; a.push(X, Y); } seg(x, a);
      a = []; for (j = -3; j <= 3; j++) a.push(t[0] + j * t[1] * .075, -t[1] * (j % 2 ? .69 : .78)); seg(x, a);
    });
    x.globalAlpha = 1;
  }
  function stamp(x, n, X, Y, s, a) { var A0 = A[n], q = k / U * s; x.globalAlpha = a || 1; x.drawImage(FI[A0[0]], A0[1], A0[2], A0[3], A0[4], X + A0[5] * q, Y + A0[6] * q, A0[3] * q, A0[4] * q); x.globalAlpha = 1; }
  var BX = .55 + .4 * Math.random();   // 열 때마다 다른 데서 나타난다
  function balloon(P) {
    var q = k / 48.2, X = (W * BX + T * 3.2) % (W + 90) - 45, Y = HH * .17 + Math.sin(T * .5) * 4, r = 10.5 * q, i; if (X < -40) return;
    g.save(); g.translate(X, Y); g.rotate(Math.sin(T * .6) * .04); g.strokeStyle = P.moon ? P.ink : "#5e5e6a"; g.lineWidth = 1; seg(g, [-r * .5, r * .95, -r * .2, r * 1.72]); seg(g, [r * .5, r * .95, r * .2, r * 1.72]);
    function bag() { g.beginPath(); g.moveTo(-r * .34, r * 1.18); g.bezierCurveTo(-r * .9, r * .72, -r * 1.06, r * .3, -r, 0); g.arc(0, 0, r, Math.PI, 0); g.bezierCurveTo(r * 1.06, r * .3, r * .9, r * .72, r * .34, r * 1.18); g.closePath(); }
    bag(); g.fillStyle = P.fill; g.fill(); g.save(); g.clip(); g.fillStyle = "#ff4b55"; for (i = -1; i < 2; i++) { g.beginPath(); g.ellipse(i * r * .78, .1 * r, r * (i ? .2 : .24), r * 1.3, 0, 0, 6.3); g.fill(); } g.restore(); bag(); g.lineWidth = 1.4; g.stroke();
    g.fillStyle = P.fill; g.fillRect(-r * .24, r * 1.66, r * .48, r * .4); g.lineWidth = 1.2; g.strokeRect(-r * .24, r * 1.66, r * .48, r * .4); g.restore();
  }
  function mist(P, base) { var i, X, w, Y; for (i = 0; i < 4; i++) { w = (90 + 60 * hash(i)) * k / 48.2; X = ((hash(i * 3) * 700 + T * (2 + i)) % (W + 2 * w)) - w; Y = base - (38 + i * 9) * k / 48.2; g.globalAlpha = .9; g.fillStyle = "#ffffff"; g.beginPath(); g.roundRect ? g.roundRect(X - w / 2, Y, w, 6, 3) : g.rect(X - w / 2, Y, w, 6); g.fill(); g.globalAlpha = 1; g.strokeStyle = P.line; g.lineWidth = 1; seg(g, [X - w * .4, Y + 6, X + w * .3, Y + 6]); } }
  function mountains(x, R, P) { peaks(x, R, P, 0, 130, 74, 128, 2, .55); peaks(x, R, P, 0, 90, 40, 78, 17, .85); var b = P.glow || P.bg, f = x.createLinearGradient(0, -46, 0, 0); f.addColorStop(0, b + "00"); f.addColorStop(1, b); x.fillStyle = f; x.fillRect(-R, -46, 2 * R, 46); }
  function hills(x, R, P) {   // 완만한 언덕, 밭고랑, 숲, 먼 마을
    var q = k / 48.2, i, X, Y;
    function hy(X) { return (30 + 13 * Math.sin(X / q / 88 + 1) + 7 * Math.sin(X / q / 37)) * q; }
    x.fillStyle = P.hill; x.strokeStyle = P.line; x.lineWidth = 1.1; x.beginPath(); x.moveTo(-R, 0); for (X = -R; X <= R + 8; X += 8) x.lineTo(X, -hy(X)); x.lineTo(R, 0); x.fill();
    for (X = -R, i = 0; X < R; X += 26 * q, i++) if (hash(i * 4.1) > .25) { var a = []; for (Y = X; Y <= X + 27 * q; Y += 4) a.push(Y, -hy(Y)); seg(x, a); }
    [["woodA", -330, .52], ["hillA", -235, .5], ["woodB", -128, .46], ["woodA", -58, .5], ["hillC", 104, .5], ["woodA", 150, .56], ["woodB", 232, .5], ["hillA", 318, .52]].forEach(function (t) { stamp(x, t[0], t[1] * q, -hy(t[1] * q) + 5, t[2], .95); });
    x.lineWidth = .9; for (i = 0; i < 9; i++) seg(x, [(-20 + i * 7) * q, -(26 - i * .6) * q, (-34 + i * 11) * q, -11 * q]);
  }
  // 마을이 선 땅: 뒤로는 풀밭, 앞으로는 자갈길, 굵은 줄 아래로는 흙 속
  function tuft(x, X, Y, h, c, w) { x.strokeStyle = c; x.lineWidth = w; seg(x, [X - h * .5, Y, X - h * .95, Y - h * .7]); seg(x, [X, Y, X + h * .08, Y - h]); seg(x, [X + h * .5, Y, X + h * .9, Y - h * .75]); }
  function ground(x, R, P) {
    var q = k / 48.2, i, j, X, Y, h, w, top = 31 * q;
    x.fillStyle = P.dirt; x.beginPath(); x.moveTo(-R, 0); for (X = -R; X <= R + 6; X += 6) x.lineTo(X, -top - 1.6 * Math.sin(X / q / 23) * q); x.lineTo(R, 0); x.fill();
    x.strokeStyle = P.line; x.lineWidth = 1.2; for (X = -R, i = 0; X < R; i++) { w = (14 + 40 * hash(i * 2.3)) * q; var a = []; for (Y = X; Y <= X + w; Y += 4) a.push(Y, -top - 1.6 * Math.sin(Y / q / 23) * q); seg(x, a); X += w + (4 + 9 * hash(i * 5.9)) * q; }
    // 길: 결을 이루는 납작한 돌
    x.fillStyle = P.hill; x.beginPath(); for (X = -R; X <= R + 6; X += 6) x.lineTo(X, -(16 + 1.6 * Math.sin(X / q / 31)) * q); for (X = R; X >= -R - 6; X -= 6) x.lineTo(X, -(3.2 + .9 * Math.sin(X / q / 19)) * q); x.fill();
    x.fillStyle = P.dirt; x.strokeStyle = P.soft; x.lineWidth = 1;
    for (j = 0; j < 4; j++) for (X = -R, i = 0; X < R; i++) { w = (5.5 + 5 * hash(i * 1.7 + j * 40)) * q; h = (2 + .5 * j) * .62 * q; Y = -(14.2 - j * 3.3 + 1.5 * Math.sin(X / q / 31)) * q; if (hash(Math.floor(X / q / 34) * 3.1 + j) + .5 * hash(i * 7.7 + j * 9) > .62) { x.beginPath(); x.ellipse(X + w / 2, Y, w / 2, h, 0, 0, 6.3); x.fill(); x.stroke(); } X += w + 2.2 * q; }
    // 풀과 꽃, 잔돌
    for (i = 0; i < R / q / 3.4; i++) { X = -R + 2 * R * hash(i * 1.37 + 5); h = hash(i * 3.9); Y = -(19 + 11 * h) * q; if (hash(i * 8.3) < .72) tuft(x, X, Y, (2.4 + 2.6 * (1 - h)) * q, h > .5 ? P.line : P.ink, h > .5 ? .9 : 1.1); else if (hash(i * 6.1) < .5) { x.strokeStyle = P.ink; x.lineWidth = 1; seg(x, [X, Y, X + .6, Y - 5 * q]); x.fillStyle = hash(i * 2.9) < .6 ? "#ff4b55" : P.fill; x.beginPath(); x.arc(X + .6, Y - 6 * q, 1.9 * q, 0, 6.3); x.fill(); if (x.fillStyle !== "#ff4b55") x.stroke(); } else { x.fillStyle = P.fill; x.strokeStyle = P.line; x.lineWidth = 1; x.beginPath(); x.ellipse(X, Y, 3 * q, 1.7 * q, 0, 0, 6.3); x.fill(); x.stroke(); } }
    // 흙 속
    for (i = 0; i < R / q / 5; i++) { X = -R + 2 * R * hash(i * 2.11 + 1); Y = (6.5 + 8 * hash(i * 4.7)) * q; w = 3 + 9 * hash(i * 2.7); h = hash(i * 5.5); if (h < .62) { x.fillStyle = P.soft; x.fillRect(X, Y, w, 1.3); } else if (h < .82) { x.fillStyle = P.hill; x.strokeStyle = P.line; x.lineWidth = 1; x.beginPath(); x.ellipse(X, Y, (2 + w * .25) * q, 1.9 * q, .2, 0, 6.3); x.fill(); x.stroke(); } else { x.fillStyle = P.soft; for (j = 0; j < 3; j++) x.fillRect(X + j * 3.4, Y + (j % 2) * 2, 1.3, 1.3); } }
  }
  function draw() {
    var P = pen(), N = P.moon ? 1 : 0, i, o, q, c, e, X, Y, L, front, base = HH + BOT * k + 1.5; q = sky() === "dusk"; FI0 = N ? IMG.things_n : q ? dusk("things") : IMG.things; FI = { things: FI0, people: N ? IMG.people_n : q ? dusk("people") : IMG.people }; front = FI0;
    g.setTransform(D, 0, 0, D, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.fillStyle = P.bg; g.fillRect(0, 0, W, HH); g.lineCap = g.lineJoin = "round";
    // 땅 가까이에만 번지는 빛
    if (P.glow) { o = g.createLinearGradient(0, base - 2.6 * k, 0, base - .4 * k); o.addColorStop(0, P.bg); o.addColorStop(1, P.glow); g.fillStyle = o; g.fillRect(0, base - 2.6 * k, W, 2.6 * k); }
    if (P.sun) {
      X = W * P.sun[0] - cam * k * .05; Y = HH * P.sun[1]; q = HH * P.sun[2]; g.fillStyle = g.strokeStyle = "#ff4b55"; g.beginPath(); g.arc(X, Y, q, 0, 6.3); g.fill();
      g.lineWidth = 1.6; g.globalAlpha = .75; g.beginPath(); for (i = 0; i < 16; i++) { c = i / 16 * 6.283 + T * .05; L = (5 + 1.6 * Math.sin(T * 1.4 + i * 2.1)) * (i % 2 ? .55 : 1); o = q + 5; g.moveTo(X + Math.cos(c) * o, Y + Math.sin(c) * o); g.lineTo(X + Math.cos(c) * (o + L), Y + Math.sin(c) * (o + L)); } g.stroke(); g.globalAlpha = 1;
      // 해 아래쪽의 빗금
      g.save(); g.beginPath(); g.arc(X, Y, q - 1, 0, 6.3); g.clip(); g.strokeStyle = "#d62c38"; g.lineWidth = 1; for (i = 0; i < 9; i++) { o = q * (.1 + i * .16); seg(g, [X - q, Y + o - q * .1, X - q * .15 + i, Y + o + q * .62]); } g.restore();
    }
    if (N) {
      stars.forEach(function (s, j) { var a = .5 + .5 * Math.sin(T * 1.6 + s[3]), X = s[0] * W, Y = s[1] * HH * 1.35, r = s[2] * 1.5; g.strokeStyle = g.fillStyle = "rgba(240,240,244," + (.35 + .6 * a).toFixed(2) + ")"; if (j % 6) { g.beginPath(); g.arc(X, Y, s[2] * .8, 0, 6.3); g.fill(); } else { g.lineWidth = 1.2; g.beginPath(); g.moveTo(X - r * 1.6, Y); g.lineTo(X + r * 1.6, Y); g.moveTo(X, Y - r * 1.6); g.lineTo(X, Y + r * 1.6); g.stroke(); } });
      X = W * .36 - cam * k * .05; Y = HH * .16; q = HH * .06; g.fillStyle = "#f0f0f4"; g.beginPath(); g.arc(X, Y, q, 0, 6.3); g.fill(); g.fillStyle = P.bg; g.beginPath(); g.arc(X - q * .48, Y - q * .2, q * .92, 0, 6.3); g.fill();
      g.fillStyle = "#c9c9d3"; [[.72, .1, .1], [.6, .52, .13], [.62, -.38, .07]].forEach(function (m) { g.beginPath(); g.arc(X + q * m[0], Y + q * m[1], q * m[2], 0, 6.3); g.fill(); });
      c = T % 11; if (c < .9) { i = Math.floor(T / 11); X = W * (.25 + .5 * hash(i)) + c * 90; Y = HH * (.05 + .12 * hash(i + 3)) + c * 38; o = g.createLinearGradient(X - 34, Y - 14, X, Y); o.addColorStop(0, "rgba(240,240,244,0)"); o.addColorStop(1, "rgba(240,240,244," + (c < .6 ? 1 : (.9 - c) / .3) + ")"); g.strokeStyle = o; g.lineWidth = 1.6; seg(g, [X - 34, Y - 14, X, Y]); }
    }
    clouds.forEach(function (c) { spr(c.n, sx(c.x + cam * .5), HH - (c.y - .3 - BOT) * k, c.s * .62); });
    if (!N) balloon(P);
    if (!N) flock.forEach(function (b) { X = ((b[0] + T * 7) % (W + 160)) - 60; Y = HH * .13 + b[1] + Math.sin(T * .7 + b[2]) * 3; q = Math.sin(T * 7 + b[2] * 3) * 2.4; g.strokeStyle = P.ink; g.lineWidth = 1.3; g.beginPath(); g.moveTo(X - 5, Y - q); g.quadraticCurveTo(X - 2, Y - 2.4, X, Y); g.quadraticCurveTo(X + 2, Y - 2.4, X + 5, Y - q); g.stroke(); });
    lay("far", .22, 136 * k / 48.2, 0, mountains); if (sky() === "morning") mist(P, base); lay("mid", .5, 80 * k / 48.2, 0, hills); lay("near", 1, 36 * k / 48.2, HH - base, ground);
    things.forEach(function (o) { if (wob[o.id]) o.q = 1 + Math.sin(wob[o.id] * 22) * .07 * wob[o.id]; else if (o.t < .7) { e = o.t / .7; o.q = e < .001 ? .01 : 1 + Math.pow(2, -9 * e) * Math.sin((e * 8 - .75) * 2.0944); } });
    function one(o, soft) { X = sx(o.x); if (X < -3 * k || X > W + 3 * k) return; e = o.s * (o.t < .7 ? Math.max(.05, Math.min(1.12, o.q)) : 1); spr(o.n, X, sy(o.y), e, false, wob[o.id] ? o.q : 0, soft); }
    row(true); things.forEach(function (o) {
      if (o.y <= .9) return; if (live(o)) one(o, true); X = sx(o.x); if (X < -3 * k || X > W + 3 * k) return;
      if (o.n === "mill") spr("fan" + Math.floor(T * 7) % 8, X, sy(o.y), o.s * (o.t < .7 ? Math.max(.05, Math.min(1.12, o.q)) : 1), false, 0, true);
      if (FLAG[o.n] && o.t > .7) pennant(o, P, .8);
    });
    row(false); things.forEach(function (o) { if (o.y > .13 && o.y <= .9 && live(o)) one(o); });
    lamps(P); lines(P); drawWrens(P); c = 0;
    if (P.lamp) glow(sx(0), sy(PY) - .25 * k, (N ? 1.8 : 1.1) * k * (1 + .05 * Math.sin(T * 9) + .03 * Math.sin(T * 23)), N ? .36 : .24, base);   // 불빛은 불과 주민보다 먼저
    L = things.filter(function (o) { return o.y <= .13; }).concat(folk); L.sort(function (a, b) { return b.y - a.y; });
    for (i = 0; i < L.length; i++) {
      o = L[i]; if (!c && o.y < cat.y) { c = 1; drawCat(P, N); } X = sx(o.x); if (X < -60 || X > W + 60) continue;
      if (o.w) {
        if (o.a < .02) continue; g.fillStyle = N ? "rgba(0,0,0,.45)" : "rgba(22,22,26,.13)"; g.beginPath(); g.ellipse(X, sy(o.y, o.up) + .5, .19 * k * cl(1 - o.z * .25, .4, 1), 2.2, 0, 0, 6.3); g.fill();
        g.globalAlpha = o.a; spr(frame(o), X, sy(o.y, o.z + o.up), hold && hold.f === o && hold.on ? 1.35 : 1, o.d < 0); g.globalAlpha = 1; continue;
      }
      one(o); if (o.n === "pit") spr("fire" + Math.floor(T * 11) % 12, X, sy(o.y) - 2, party > 0 ? 1.25 : .95 + .05 * Math.sin(T * 5));
    }
    if (!c) drawCat(P, N);
    FI.things = front;
    // 마을이 서 있는 줄: 앱의 굵은 줄과 같은 굵기
        g.fillStyle = P.ink; g.fillRect(0, base, W, 3);
    // 줄 앞에 나온 풀은 바람에 흔들린다
    g.strokeStyle = P.ink; g.lineWidth = 1.4; g.beginPath(); c = [];
    for (i = -26; i <= 26; i++) { if (hash(i * 3.3) > .62) continue; X = sx(i * .38 + hash(i + 40) * .3); if (X < -9 || X > W + 9) continue; q = (3.2 + hash(i * 1.9) * 3) * k / 48.2; o = Math.sin(T * 1.3 + i * .9) * 1.1 + Math.sin(T * .5 + i * .2) * .8; g.moveTo(X - q * .4, base + 1); g.lineTo(X - q * .8 + o, base - q * .7); g.moveTo(X, base + 1); g.lineTo(X + o, base - q); g.moveTo(X + q * .4, base + 1); g.lineTo(X + q * .9 + o, base - q * .75); if (hash(i * 7.1) < .28) c.push([X + o, base - q - 1.4]); } g.stroke();
    g.fillStyle = "#ff4b55"; g.beginPath(); c.forEach(function (p) { g.moveTo(p[0] + 2, p[1]); g.arc(p[0], p[1], 2, 0, 6.3); }); g.fill();
    [1.1, 0].forEach(function (e, n) { g.fillStyle = n ? P.fill : P.smoke; smoke.forEach(function (p) { var u = p.t / p.L, r = (p.r * .62 + Math.sin(Math.min(1, u * 1.5) * 1.57) * .068) * k * (u > .65 ? (1 - u) / .35 : 1); if (r < .6) return; g.beginPath(); g.arc(sx(p.x) + Math.sin(p.t * 2 + p.r * 90) * 1.6, sy(p.y, p.z), r + e, 0, 6.3); g.fill(); }); });
    // 밤: 반딧불
    if (N) for (i = 0; i < 12; i++) { q = Math.sin(T * 1.5 + i * 1.9); if (q < 0) continue; X = sx(-8 + i * 1.45 + Math.sin(T * .4 + i * 2) * .5); Y = base - (9 + 26 * hash(i * 3.3) + 6 * Math.sin(T * .6 + i)) * k / 48.2; g.globalAlpha = q; g.fillStyle = "#ffcd60"; g.beginPath(); g.arc(X, Y, 1.5, 0, 6.3); g.fill(); g.globalAlpha = 1; }
    marks();
    folk.forEach(function (f) { if (f.sayT > 0 && f.a > .5 && sx(f.x) > 6 && sx(f.x) < W - 6) bubble(sx(f.x), sy(f.y, f.z + f.up + (f.w === "mage" ? .88 : .8)), f.say, cl(f.sayT * 4, 0, 1), P, f.sm); });
  }
  // 살림을 펜으로 긋는다
  function lamps(P, front) {
    LAMP.forEach(function (l) { if (!has(l[0])) return; var X = sx(l[1]), Y = sy(.12), t = Y - .8 * k, q = k / 48.2, o; if (X < -40 || X > W + 40) return;
      if (P.lamp) glow(X, t, 21 * q, .42);
      g.strokeStyle = P.ink; g.lineWidth = 2.2; seg(g, [X, Y, X, t + 5 * q]); g.lineWidth = 1.4; seg(g, [X - 3.4 * q, Y, X + 3.4 * q, Y]); seg(g, [X - 2.6 * q, t + 8 * q, X + 2.6 * q, t + 8 * q]);
      g.fillStyle = P.lamp ? "#ffcd60" : P.fill; g.lineWidth = 1.4; g.beginPath(); g.moveTo(X - 2.6 * q, t + 5 * q); g.lineTo(X - 3.8 * q, t - 2.5 * q); g.lineTo(X + 3.8 * q, t - 2.5 * q); g.lineTo(X + 2.6 * q, t + 5 * q); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = "#ff4b55"; g.beginPath(); g.moveTo(X - 5 * q, t - 2.5 * q); g.lineTo(X, t - 7 * q); g.lineTo(X + 5 * q, t - 2.5 * q); g.closePath(); g.fill(); g.stroke(); });
  }
  function lines(P) {   // 가랜드(f)와 빨래(c): 줄이 처지고 바람에 흔들린다
    LINE.forEach(function (l, n) { if (!has(l[0]) || l[5] === "c" && has("tavern")) return; var x0 = sx(l[1]), y0 = sy(.12, l[2]), x1 = sx(l[3]), y1 = sy(.12, l[4]), q = k / 48.2, N = 5, i, u, X, Y, w; if (Math.max(x0, x1) < -9 || Math.min(x0, x1) > W + 9) return;
      function pt(u) { return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + 4 * u * (1 - u) * (7 + Math.sin(T * 1.1 + n)) * q]; }
      if (l[5] === "c") { g.strokeStyle = P.ink; g.lineWidth = 2; seg(g, [x1, sy(.12), x1, y1 - 2]); }
      g.strokeStyle = P.ink; g.lineWidth = 1; X = []; for (i = 0; i <= 10; i++) { u = pt(i / 10); X.push(u[0], u[1]); } seg(g, X);
      for (i = 0; i < N; i++) { u = pt((i + .6) / (N + .2)); X = u[0]; Y = u[1]; w = Math.sin(T * 2.2 + i * .8 + n) * 1.3; g.fillStyle = i % 2 ? P.fill : "#ff4b55"; g.lineWidth = 1; g.beginPath();
        if (l[5] === "c") { if (i > 3) break; g.moveTo(X - 3 * q, Y); g.lineTo(X + 3 * q, Y); g.lineTo(X + 3 * q + w, Y + (i % 2 ? 9 : 7) * q); g.lineTo(X - 3 * q + w, Y + (i % 2 ? 9 : 7) * q); }
        else { g.moveTo(X - 2.6 * q, Y); g.lineTo(X + 2.6 * q, Y); g.lineTo(X + w * .7, Y + 5.6 * q); } g.closePath(); g.fill(); g.stroke(); } });
  }
  function pennant(o, P, a) {   // 성과 망루 꼭대기의 깃발
    var f = FLAG[o.n], X = sx(o.x + f[0]), Y = sy(o.y, f[1]), q = k / 48.2, i, t = [], b = []; for (i = 0; i <= 5; i++) { t.push([X + i * 3 * q, Y + Math.sin(T * 5 - i * .9) * i * .42 * q + i * .55 * q]); b.push([X + i * 3 * q, Y + (7 - i * .75) * q + Math.sin(T * 5 - i * .9) * i * .42 * q]); }
    g.globalAlpha = a; g.strokeStyle = P.ink; g.lineWidth = 1.7; seg(g, [X, Y + 13 * q, X, Y - 2]); g.lineWidth = 1.3; g.fillStyle = "#ff4b55"; g.beginPath(); t.concat(b.reverse()).forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath(); g.fill(); g.stroke(); g.globalAlpha = 1;
  }
  function drawCat(P, N) {
    var q = k / 48.2 * 1.05, X = sx(cat.x), Y = sy(cat.y), i, a = cat.w * 9; if (X < -20 || X > W + 20) return; g.save(); g.translate(X, Y); g.scale(cat.d * q, q); g.fillStyle = N ? "#33333c" : "#16161a"; g.strokeStyle = N ? P.ink : "#16161a"; g.lineWidth = N ? 1.1 : 1; g.lineCap = g.lineJoin = "round";
    function b(f) { g.beginPath(); f(); g.fill(); g.stroke(); }
    if (cat.m === "walk") {
      g.lineWidth = 1.9; for (i = 0; i < 4; i++) { var l = [-4.4, -2.9, 2.2, 3.7][i]; seg(g, [l, -4, l + Math.sin(a + i * 2.4) * 1.7, 0]); }
      g.lineWidth = 2; g.beginPath(); g.moveTo(-5, -6); g.quadraticCurveTo(-8.6, -7, -8 + Math.sin(T * 3), -11.5); g.stroke(); g.lineWidth = N ? 1.1 : 1;
      b(function () { g.ellipse(-.4, -5.6, 5.6, 2.5, 0, 0, 6.3); }); g.translate(6, -8.6 + Math.sin(a * 2) * .3);
    } else {
      g.lineWidth = 2; g.beginPath(); g.moveTo(-3, -1); g.quadraticCurveTo(-8, -.4, -8.4 + Math.sin(T * 2) * 1.2, -4.4 - Math.sin(T * 2)); g.stroke(); g.lineWidth = N ? 1.1 : 1;
      b(function () { g.moveTo(-4, 0); g.quadraticCurveTo(-4.4, -6.6, .6, -8.4); g.lineTo(3.4, -7); g.quadraticCurveTo(3.8, -3, 3.4, 0); g.closePath(); }); g.translate(2.2, -10);
    }
    b(function () { g.moveTo(-3.2, -.8); g.lineTo(-3, -4.8); g.lineTo(-1, -3); g.lineTo(1, -3); g.lineTo(3, -4.8); g.lineTo(3.2, -.8); g.quadraticCurveTo(2.8, 2.6, 0, 2.6); g.quadraticCurveTo(-2.8, 2.6, -3.2, -.8); g.closePath(); });
    g.fillStyle = "#ff4b55"; g.fillRect(-2.3, 2.1, 4.4, 1.3); if (T % 4.3 > .16) { g.fillStyle = N ? "#ffcd60" : "#ffffff"; g.beginPath(); g.arc(-.5, -.5, .7, 0, 6.3); g.arc(1.8, -.5, .7, 0, 6.3); g.fill(); } g.restore();
  }
  function drawWrens(P) {
    wrens.forEach(function (b) { if (b.m === "gone") return; var X = sx(b.x), Y = sy(b.y, b.z), q = k / 48.2, up = b.m === "fly" || b.m === "land", w = Math.sin(T * 26), n = !up && !b.vx && Math.sin(T * 5 + b.y * 80) > .55; if (X < -9 || X > W + 9) return; g.save(); g.translate(X, Y); g.scale(b.d * q, q); g.strokeStyle = P.ink; g.lineWidth = 1.1; g.fillStyle = P.fill;
      if (!up) seg(g, [0, 0, 0, -1.6]); g.beginPath(); g.moveTo(-5, -4.4); g.quadraticCurveTo(-1, -6.4, 1, -5.6); g.quadraticCurveTo(2.6, -3, 0, -1.6); g.quadraticCurveTo(-2.6, -1.4, -5, -4.4); g.fill(); g.stroke();
      g.fillStyle = "#ff4b55"; g.beginPath(); g.arc(n ? 2.6 : 2, n ? -3 : -6, 1.7, 0, 6.3); g.fill(); g.stroke(); seg(g, n ? [3.8, -2, 5, -1] : [3.6, -6, 5, -5.6]);
      if (up) { g.fillStyle = P.fill; g.beginPath(); g.moveTo(-1.6, -4.6); g.lineTo(-3.4, -4.6 - w * 5); g.lineTo(.8, -4.8); g.fill(); g.stroke(); } g.restore(); });
  }
  function marks() {
    bits.forEach(function (p) {
      var u = p.t / p.L, X = sx(p.x), Y = sy(p.y, p.z), r = p.r * k; g.globalAlpha = cl((1 - u) * 1.8, 0, 1);
      if (p.k === "h") { g.fillStyle = "#ff4b55"; r *= 1.5; g.beginPath(); g.moveTo(X, Y + r); g.bezierCurveTo(X - r * 1.7, Y - r * .1, X - r * .8, Y - r * 1.3, X, Y - r * .35); g.bezierCurveTo(X + r * .8, Y - r * 1.3, X + r * 1.7, Y - r * .1, X, Y + r); g.fill(); }
      else if (p.k === "p") { g.save(); g.translate(X, Y); g.rotate(p.w + p.t * 3); g.scale(1, Math.cos(p.t * 6 + p.w)); g.fillStyle = p.c; g.fillRect(-r, -r * .6, r * 2, r * 1.2); g.restore(); }
      else { g.fillStyle = p.c; g.beginPath(); g.arc(X, Y, r, 0, 6.3); g.fill(); }
    }); g.globalAlpha = 1;
  }
  function bubble(X, Y, t, a, P, dot) {
    g.globalAlpha = a; g.font = "700 " + (dot ? 9 : 11) + "px Pretendard, sans-serif"; var w = g.measureText(t).width + (dot ? 9 : 14), h = dot ? 13 : 19, r = h / 2, x = cl(X - w / 2, 4, W - w - 4), y = Math.max(4, Y - h - 5);
    function box() { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.lineTo(X + 3.5, y + h); g.lineTo(X, y + h + 4.5); g.lineTo(X - 3.5, y + h); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
    X = cl(X, x + r + 1, x + w - r - 1); box(); g.fillStyle = "#ffffff"; g.fill(); if (!P.moon) { g.strokeStyle = "#16161a"; g.lineWidth = dot ? 1.4 : 1.7; g.stroke(); }
    g.fillStyle = "#16161a"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, x + w / 2, y + h / 2 + .5); g.globalAlpha = 1;
  }

  // ----- 크기와 손가락 -----
  function clampCam() { var m = Math.max(0, HALF - W / k / 2); cam = cl(cam, -m, m); }
  function size() { var w = el.clientWidth || 358, h = el.clientHeight || 268; if (w === W && h === HH) return; W = w; HH = h; k = h / H; D = Math.min(window.devicePixelRatio || 1, 2.5); cv.width = Math.round(w * D); cv.height = Math.round(h * D); clampCam(); }
  function at(e) { var r = cv.getBoundingClientRect(), t = e.touches && e.touches[0] || e; return [t.clientX - r.left, t.clientY - r.top]; }
  function who(p) { var b = null, bd = 99; folk.forEach(function (f) { if (f.m === "in") return; var X = sx(f.x), Y = sy(f.y, f.z + f.up + .36), d = Math.hypot(p[0] - X, (p[1] - Y) / 1.25); if (d < bd) { bd = d; b = f; } }); return bd < Math.max(24, .5 * k) ? b : null; }
  function thing(p) { var r = null; things.slice().sort(function (a, b) { return b.y - a.y; }).forEach(function (o) { var a = A[o.n], q = k / U * o.s, X = sx(o.x), Y = sy(o.y), x0 = X + a[7] * q, x1 = X + a[8] * q, y0 = Y + a[6] * q; if (p[0] > x0 && p[0] < x1 && p[1] > y0 && p[1] < Y + 8) r = o; }); return r; }
  function down(e) {
    var p = at(e), f = who(p); camV = 0;
    if (f) { hold = { f: f, p: p, on: false, t: T }; if (e.cancelable && e.type === "touchstart") e.preventDefault(); }
    else pan = { p: p, x: p[0], moved: 0, t: performance.now() };
  }
  function move(e) {
    var p; if (hold) { p = at(e); if (e.cancelable) e.preventDefault(); if (!hold.on && Math.hypot(p[0] - hold.p[0], p[1] - hold.p[1]) > 6) { hold.on = true; hold.f.way = []; hold.f.then = null; hold.f.seat = null; } if (hold.on) { var f = hold.f; f.x = cl((p[0] - W / 2) / k + cam, 1 - HALF, HALF - 1); var u = (HH - p[1]) / k + BOT; f.y = cl(u * .3 - .5, -.42, .05); f.z = Math.max(.2, u - off(f.y) - .3); f.vz = 0; f.m = "held"; if (p[0] < 26) cam -= .05; if (p[0] > W - 26) cam += .05; } }
    else if (pan) { p = at(e); var dx = p[0] - pan.x, n = performance.now(); pan.x = p[0]; pan.moved += Math.abs(dx); cam -= dx / k; camV = -dx / k / Math.max(.008, (n - pan.t) / 1000) * .6; pan.t = n; clampCam(); }
  }
  function up() {
    if (hold) { var f = hold.f, on = hold.on; hold = null; if (on) { f.vz = 0; f.m = "held"; if (Math.hypot(f.x, (f.y - PY) * 1.2) < .45) f.x += f.x < 0 ? -.45 : .45; } else hop(f, pick(pen().lamp ? SAYN : SAY)); }
    else if (pan) { if (pan.moved < 8) { var o = thing(pan.p), P = pan.p; wrens.forEach(function (b) { if (b.m === "peck" && Math.hypot(sx(b.x) - P[0], sy(b.y, .1) - P[1]) < 26) scare(b); }); if (Math.hypot(sx(cat.x) - P[0], sy(cat.y, .15) - P[1]) < 20) { heart(cat.x, cat.y, .4); cat.m = "sit"; cat.t = 4; o = null; } if (o) { wob[o.id] = .8; if (CHIM[o.n]) for (var i = 0; i < 5; i++) smoke.push({ x: o.x + CHIM[o.n][0], y: o.y, z: CHIM[o.n][1], vx: rnd(-.05, .2), vz: rnd(.3, .6), r: .07, t: 0, L: rnd(1.4, 2.4) }); if (o.n === "pit") for (i = 0; i < 12; i++) bits.push({ k: "s", x: rnd(-.12, .12), y: PY, z: .5, vx: rnd(-.3, .3), vz: rnd(1, 1.9), t: 0, L: rnd(.6, 1.1), r: .022, c: "#ff4b55" }); } camV = 0; } pan = null; }
  }
  var touch = "ontouchstart" in window;
  if (touch) { cv.addEventListener("touchstart", down, { passive: false }); cv.addEventListener("touchmove", move, { passive: false }); cv.addEventListener("touchend", up); cv.addEventListener("touchcancel", function () { if (hold) up(); pan = null; }); }
  else { cv.addEventListener("mousedown", down); window.addEventListener("mousemove", move); window.addEventListener("mouseup", up); }

  function loop(ts) {
    if (dead) return; var dt = Math.min(.1, (ts - last) / 1000 || 0); last = ts;
    // 안 보일 때는 그리지 않고 0.3초에 한 번만 돌아왔는지 본다
    if (document.hidden || !cv.getClientRects().length || (art.quiet && art.quiet())) { rest = setTimeout(function () { raf = requestAnimationFrame(loop); }, 300); return; }
    raf = requestAnimationFrame(loop);
    acc += dt; if (acc < .03 && !pan && !hold) return; size(); step(acc); acc = 0; draw();
  }
  function set(n, quiet) { var o = {}, a; for (a in st) o[a] = st[a]; for (a in n) o[a] = n[a]; var grew = st.day !== undefined && !quiet && (o.day > st.day || o.units > st.units || o.studyDays > st.studyDays), same = st.day === o.day && st.units === o.units && st.studyDays === o.studyDays; st = o; if (!same) build(grew); }
  size(); set(first, true); draw(); raf = requestAnimationFrame(loop);
  return {
    update: function (n) { set(n); },
    cheer: function () { folk.forEach(function (f, i) { setTimeout(function () { if (!dead) hop(f, i ? "" : "Well done!"); }, i * 90); }); },
    celebrate: function () { party = 9; partyT = 0; folk.forEach(function (f) { f.seat = null; if (!(hold && hold.f === f)) decide(f); }); },
    look: function (x) { cam = x; clampCam(); },
    destroy: function () { dead = true; cancelAnimationFrame(raf); clearTimeout(rest); window.removeEventListener("mousemove", move); window.removeEventListener("mouseup", up); if (cv.parentNode) cv.parentNode.removeChild(cv); },
    _: { cam: function () { return [cam, k, W, HH]; }, step: step, draw: draw, folk: folk, state: function () { return st; }, things: function () { return things; } }
  };
}

var VILLAGE = {"castle":["things",0,0,232,443,-116.0,-421.9,-114.0,114.0],"church":["things",234,0,280,385,-144.3,-358.4,-142.3,133.7],"tower":["things",516,0,186,379,-92.9,-358.3,-90.9,91.1],"homeB":["things",704,0,261,360,-125.8,-330.8,-123.8,133.2],"homeB2":["things",967,0,255,359,-131.6,-333.6,-129.6,121.4],"mill":["things",1224,0,252,345,-124.4,-323.3,-122.4,125.6],"tavern":["things",1478,0,275,332,-136.3,-305.4,-134.3,136.7],"lumber":["things",1755,0,273,329,-139.5,-307.7,-137.5,131.5],"treeB":["things",0,445,186,314,-92.7,-279.5,-90.7,91.3],"treeA":["things",188,445,139,283,-73.0,-251.3,-71.0,64.0],"homeA":["things",329,445,256,267,-127.8,-245.2,-125.8,126.2],"homeA2":["things",587,445,237,266,-118.1,-245.6,-116.1,116.9],"fan7":["things",826,445,235,243,-91.4,-330.3,-90.4,142.6],"fan1":["things",1063,445,235,242,-91.4,-329.3,-90.4,142.6],"fan2":["things",1300,445,231,241,-89.4,-329.3,-89.4,141.6],"fan0":["things",1533,445,229,239,-88.4,-328.3,-87.4,139.6],"fan6":["things",1764,445,231,237,-89.4,-327.3,-89.4,141.6],"fan3":["things",0,761,220,231,-84.4,-324.3,-83.4,135.6],"fan5":["things",222,761,220,223,-84.4,-320.3,-83.4,135.6],"smith":["things",444,761,266,218,-133.9,-194.2,-131.9,130.1],"fan4":["things",712,761,201,213,-74.4,-315.3,-73.4,125.6],"market":["things",915,761,340,209,-176.0,-184.6,-174.0,162.0],"hillC":["things",1257,761,198,183,-91.2,-163.6,-90.2,106.8],"hillA":["things",1457,761,213,178,-99.7,-159.1,-99.7,113.3],"build":["things",1672,761,260,176,-133.5,-151.0,-131.5,124.5],"woodB":["things",0,994,239,155,-116.9,-139.2,-115.9,122.1],"tent":["things",241,994,173,153,-86.3,-135.1,-84.3,84.7],"well":["things",416,994,129,153,-64.4,-141.5,-62.4,62.6],"cloud_big":["things",547,994,272,150,-135.7,-82.1,-134.7,136.3],"cloud_small":["things",821,994,178,143,-88.5,-72.4,-87.5,88.5],"woodA":["things",1001,994,236,137,-117.2,-117.9,-117.2,117.8],"fire1":["things",1239,994,45,81,-20.4,-83.8,-19.4,23.6],"fire7":["things",1286,994,44,81,-22.4,-83.8,-22.4,21.6],"bush":["things",1332,994,47,80,-23.1,-72.5,-21.1,21.9],"fire2":["things",1381,994,44,80,-21.4,-82.8,-20.4,22.6],"fire8":["things",1427,994,44,80,-23.4,-82.8,-23.4,20.6],"fence":["things",1473,994,149,76,-74.3,-70.2,-72.3,72.7],"fire0":["things",1624,994,44,75,-20.4,-77.8,-19.4,23.6],"fire3":["things",1670,994,44,75,-22.4,-77.8,-21.4,21.6],"fire6":["things",1716,994,44,75,-21.4,-77.8,-21.4,21.6],"fire9":["things",1762,994,44,75,-23.4,-77.8,-23.4,19.6],"fire4":["things",1808,994,44,69,-22.4,-71.8,-21.4,21.6],"fire10":["things",1854,994,45,69,-23.4,-71.8,-22.4,20.6],"fire11":["things",1901,994,46,69,-22.4,-71.8,-21.4,22.6],"fire5":["things",1949,994,44,68,-21.4,-70.8,-21.4,21.6],"cart":["things",0,1151,96,53,-48.0,-42.4,-46.0,46.0],"stone":["things",98,1151,73,53,-36.6,-43.4,-34.6,34.4],"pit":["things",173,1151,78,50,-40.2,-38.2,-38.2,35.8],"crate2":["things",253,1151,65,46,-23.9,-36.0,-21.9,39.1],"barrel":["things",320,1151,41,45,-20.2,-37.9,-18.2,18.8],"crate":["things",363,1151,46,44,-22.9,-35.4,-20.9,21.1],"logs":["things",411,1151,72,42,-35.6,-31.0,-33.6,34.4],"bucket":["things",485,1151,32,29,-15.8,-22.5,-13.8,14.2],"bench":["things",519,1151,73,29,-36.2,-22.2,-34.2,34.8],"sack":["things",594,1151,34,25,-16.9,-18.5,-14.9,15.1],"c_mage_held1":["people",0,0,92,111,-44.6,-101.0,-42.6,45.4],"c_mage_held0":["people",94,0,92,110,-45.6,-103.0,-43.6,44.4],"c_mage_idle0":["people",188,0,92,109,-45.6,-100.0,-43.6,44.4],"c_mage_idle1":["people",282,0,92,109,-45.6,-100.0,-43.6,44.4],"c_mage_idle5":["people",376,0,92,109,-45.6,-100.0,-43.6,44.4],"c_mage_act1":["people",470,0,91,109,-44.6,-100.0,-42.6,44.4],"c_mage_act2":["people",563,0,91,109,-44.6,-100.0,-42.6,44.4],"c_mage_act5":["people",656,0,91,109,-44.6,-100.0,-42.6,44.4],"c_mage_act6":["people",749,0,91,109,-43.6,-100.0,-41.6,45.4],"c_mage_act7":["people",842,0,91,109,-44.6,-100.0,-42.6,44.4],"c_mage_walk6":["people",0,113,89,108,-44.6,-99.0,-42.6,42.4],"c_mage_idle2":["people",91,113,92,108,-45.6,-99.0,-43.6,44.4],"c_mage_idle3":["people",185,113,92,108,-45.6,-99.0,-43.6,44.4],"c_mage_idle4":["people",279,113,92,108,-45.6,-99.0,-43.6,44.4],"c_mage_cheer0":["people",373,113,92,108,-45.6,-100.0,-43.6,44.4],"c_mage_act0":["people",467,113,91,108,-45.6,-99.0,-43.6,43.4],"c_mage_act4":["people",560,113,89,108,-47.6,-99.0,-45.6,39.4],"c_mage_walk4":["people",651,113,89,107,-44.6,-98.0,-42.6,42.4],"c_mage_walk7":["people",742,113,89,107,-43.6,-98.0,-41.6,43.4],"c_mage_cheer7":["people",833,113,92,107,-48.6,-99.0,-46.6,41.4],"c_mage_act3":["people",927,113,89,107,-48.6,-98.0,-46.6,38.4],"c_mage_walk0":["people",0,223,89,106,-43.6,-98.0,-41.6,43.4],"c_mage_walk2":["people",91,223,89,106,-44.6,-99.0,-42.6,42.4],"c_mage_walk5":["people",182,223,89,106,-44.6,-97.0,-42.6,42.4],"c_mage_cheer3":["people",273,223,91,106,-48.6,-98.0,-46.6,40.4],"c_mage_sit0":["people",366,223,92,106,-46.6,-89.0,-44.6,43.4],"c_mage_sit1":["people",460,223,92,106,-48.6,-90.0,-46.6,41.4],"c_mage_sit2":["people",554,223,92,106,-49.6,-89.0,-47.6,40.4],"c_mage_sit3":["people",648,223,91,106,-46.6,-89.0,-44.6,42.4],"c_mage_walk1":["people",741,223,90,105,-44.6,-97.0,-42.6,43.4],"c_mage_walk3":["people",833,223,89,105,-44.6,-98.0,-42.6,42.4],"c_mage_cheer1":["people",924,223,92,105,-45.6,-97.0,-43.6,44.4],"c_mage_cheer6":["people",0,331,92,105,-48.6,-97.0,-46.6,41.4],"c_mage_cheer2":["people",94,331,92,104,-44.6,-96.0,-42.6,45.4],"c_mage_cheer4":["people",188,331,92,104,-46.6,-96.0,-44.6,43.4],"c_mage_cheer5":["people",282,331,92,104,-43.6,-96.0,-41.6,46.4],"c_bear_act7":["people",376,331,55,100,-25.6,-87.0,-23.6,27.4],"c_knight_held0":["people",433,331,84,100,-33.6,-93.0,-31.6,48.4],"c_knight_held1":["people",519,331,84,100,-33.6,-90.0,-31.6,48.4],"c_bear_act0":["people",605,331,55,98,-26.6,-88.0,-24.6,26.4],"c_knight_idle0":["people",662,331,63,98,-27.6,-89.0,-25.6,33.4],"c_knight_idle1":["people",727,331,63,98,-27.6,-89.0,-25.6,33.4],"c_knight_idle2":["people",792,331,63,98,-27.6,-89.0,-25.6,33.4],"c_knight_idle4":["people",857,331,63,98,-27.6,-89.0,-25.6,33.4],"c_knight_idle5":["people",922,331,63,98,-27.6,-89.0,-25.6,33.4],"c_knight_cheer0":["people",0,438,56,98,-27.6,-89.0,-25.6,26.4],"c_knight_cheer1":["people",58,438,56,98,-27.6,-89.0,-25.6,26.4],"c_knight_cheer3":["people",116,438,58,98,-30.6,-89.0,-28.6,25.4],"c_knight_cheer5":["people",176,438,56,98,-25.6,-89.0,-23.6,28.4],"c_knight_cheer7":["people",234,438,58,98,-29.6,-89.0,-27.6,26.4],"c_bear_walk6":["people",294,438,59,97,-26.6,-88.0,-24.6,30.4],"c_bear_walk7":["people",355,438,58,97,-25.6,-88.0,-23.6,30.4],"c_bear_act1":["people",415,438,56,97,-27.6,-88.0,-25.6,26.4],"c_bear_act4":["people",473,438,56,97,-30.6,-89.0,-28.6,23.4],"c_bear_held0":["people",531,438,81,97,-46.6,-90.0,-44.6,32.4],"c_bear_held1":["people",614,438,82,97,-47.6,-87.0,-45.6,32.4],"c_knight_walk4":["people",698,438,68,97,-26.6,-88.0,-24.6,39.4],"c_knight_walk6":["people",768,438,64,97,-26.6,-88.0,-24.6,35.4],"c_knight_walk7":["people",834,438,58,97,-25.6,-88.0,-23.6,30.4],"c_knight_idle3":["people",894,438,63,97,-27.6,-88.0,-25.6,33.4],"c_knight_cheer2":["people",959,438,56,97,-26.6,-88.0,-24.6,27.4],"c_knight_cheer4":["people",0,538,58,97,-28.6,-88.0,-26.6,27.4],"c_knight_cheer6":["people",60,538,59,97,-30.6,-88.0,-28.6,26.4],"c_knight_act1":["people",121,538,57,97,-25.6,-88.0,-23.6,29.4],"c_knight_act2":["people",180,538,58,97,-26.6,-88.0,-24.6,29.4],"c_knight_act3":["people",240,538,60,97,-27.6,-88.0,-25.6,30.4],"c_knight_act4":["people",302,538,61,97,-26.6,-88.0,-24.6,32.4],"c_bear_walk0":["people",365,538,58,96,-25.6,-88.0,-23.6,30.4],"c_bear_walk4":["people",425,538,58,96,-26.6,-87.0,-24.6,29.4],"c_bear_idle0":["people",485,538,55,96,-27.6,-87.0,-25.6,25.4],"c_bear_idle1":["people",542,538,55,96,-27.6,-87.0,-25.6,25.4],"c_bear_idle5":["people",599,538,55,96,-27.6,-87.0,-25.6,25.4],"c_bear_cheer3":["people",656,538,60,96,-32.6,-88.0,-30.6,25.4],"c_bear_cheer7":["people",718,538,60,96,-31.6,-88.0,-29.6,26.4],"c_bear_act2":["people",780,538,55,96,-26.6,-87.0,-24.6,26.4],"c_bear_act3":["people",837,538,55,96,-28.6,-87.0,-26.6,24.4],"c_knight_walk0":["people",894,538,58,96,-25.6,-88.0,-23.6,30.4],"c_knight_walk1":["people",954,538,58,96,-25.6,-87.0,-23.6,30.4],"c_knight_walk2":["people",0,637,64,96,-26.6,-88.0,-24.6,35.4],"c_knight_walk5":["people",66,637,67,96,-26.6,-87.0,-24.6,38.4],"c_knight_act5":["people",135,637,62,96,-26.6,-87.0,-24.6,33.4],"c_knight_act6":["people",199,637,63,96,-26.6,-87.0,-24.6,34.4],"c_knight_act7":["people",264,637,64,96,-26.6,-87.0,-24.6,35.4],"c_bear_walk2":["people",330,637,59,95,-26.6,-88.0,-24.6,30.4],"c_bear_walk3":["people",391,637,58,95,-26.6,-88.0,-24.6,29.4],"c_bear_walk5":["people",451,637,59,95,-26.6,-86.0,-24.6,30.4],"c_bear_idle2":["people",512,637,55,95,-27.6,-86.0,-25.6,25.4],"c_bear_idle3":["people",569,637,55,95,-27.6,-86.0,-25.6,25.4],"c_bear_idle4":["people",626,637,55,95,-27.6,-86.0,-25.6,25.4],"c_bear_cheer0":["people",683,637,56,95,-27.6,-87.0,-25.6,26.4],"c_bear_cheer1":["people",741,637,56,95,-27.6,-87.0,-25.6,26.4],"c_bear_cheer5":["people",799,637,57,95,-26.6,-87.0,-24.6,28.4],"c_bear_cheer6":["people",858,637,60,95,-31.6,-87.0,-29.6,26.4],"c_bear_act6":["people",920,637,61,95,-24.6,-81.0,-22.6,34.4],"c_knight_walk3":["people",0,735,67,95,-26.6,-88.0,-24.6,38.4],"c_knight_sit0":["people",69,735,56,95,-27.6,-79.0,-25.6,26.4],"c_knight_sit1":["people",127,735,58,95,-31.6,-79.0,-29.6,24.4],"c_knight_sit2":["people",187,735,58,95,-31.6,-79.0,-29.6,24.4],"c_knight_act0":["people",247,735,65,95,-26.6,-86.0,-24.6,36.4],"c_bear_walk1":["people",314,735,58,94,-25.6,-86.0,-23.6,30.4],"c_bear_cheer2":["people",374,735,56,94,-26.6,-86.0,-24.6,27.4],"c_bear_cheer4":["people",432,735,57,94,-28.6,-86.0,-26.6,26.4],"c_bear_sit3":["people",491,735,64,94,-37.6,-78.0,-35.6,24.4],"c_bear_act5":["people",557,735,64,94,-25.6,-81.0,-23.6,36.4],"c_knight_sit3":["people",623,735,56,94,-27.6,-79.0,-25.6,26.4],"c_bear_sit0":["people",681,735,64,93,-37.6,-77.0,-35.6,24.4],"c_bear_sit1":["people",747,735,63,93,-36.6,-77.0,-34.6,24.4],"c_bear_sit2":["people",812,735,63,93,-36.6,-77.0,-34.6,24.4],"c_mage2_held1":["people",877,735,68,91,-33.6,-81.0,-31.6,32.4],"c_rogue_held0":["people",947,735,68,90,-33.6,-83.0,-31.6,32.4],"c_rogue_held1":["people",0,832,68,90,-33.6,-80.0,-31.6,32.4],"c_beard_held0":["people",70,832,68,90,-33.6,-83.0,-31.6,32.4],"c_beard_held1":["people",140,832,68,90,-33.6,-80.0,-31.6,32.4],"c_mage2_held0":["people",210,832,68,90,-33.6,-83.0,-31.6,32.4],"c_mage2_idle0":["people",280,832,54,89,-26.6,-80.0,-24.6,25.4],"c_mage2_act0":["people",336,832,52,89,-26.6,-80.0,-24.6,23.4],"c_mage2_act6":["people",390,832,52,89,-30.6,-80.0,-28.6,19.4],"c_mage2_act7":["people",444,832,51,89,-27.6,-80.0,-25.6,21.4],"c_rogue_walk6":["people",497,832,51,88,-24.6,-79.0,-22.6,24.4],"c_rogue_walk7":["people",550,832,51,88,-24.6,-79.0,-22.6,24.4],"c_rogue_idle0":["people",603,832,54,88,-26.6,-79.0,-24.6,25.4],"c_rogue_idle1":["people",659,832,54,88,-26.6,-79.0,-24.6,25.4],"c_rogue_idle2":["people",715,832,54,88,-26.6,-79.0,-24.6,25.4],"c_rogue_idle4":["people",771,832,54,88,-26.6,-79.0,-24.6,25.4],"c_rogue_idle5":["people",827,832,54,88,-26.6,-79.0,-24.6,25.4],"c_rogue_act0":["people",883,832,51,88,-25.6,-79.0,-23.6,23.4],"c_rogue_act1":["people",936,832,51,88,-25.6,-79.0,-23.6,23.4],"c_rogue_act7":["people",0,924,52,88,-25.6,-79.0,-23.6,24.4],"c_beard_walk6":["people",54,924,49,88,-23.6,-79.0,-21.6,23.4],"c_beard_walk7":["people",105,924,49,88,-23.6,-79.0,-21.6,23.4],"c_beard_idle0":["people",156,924,54,88,-26.6,-79.0,-24.6,25.4],"c_beard_idle1":["people",212,924,54,88,-26.6,-79.0,-24.6,25.4],"c_beard_idle2":["people",268,924,54,88,-26.6,-79.0,-24.6,25.4],"c_beard_idle4":["people",324,924,54,88,-26.6,-79.0,-24.6,25.4],"c_beard_idle5":["people",380,924,54,88,-26.6,-79.0,-24.6,25.4],"c_beard_act0":["people",436,924,51,88,-25.6,-79.0,-23.6,23.4],"c_mage2_walk4":["people",489,924,60,88,-31.6,-79.0,-29.6,26.4],"c_mage2_walk6":["people",551,924,57,88,-31.6,-79.0,-29.6,23.4],"c_mage2_walk7":["people",610,924,57,88,-30.6,-79.0,-28.6,24.4],"c_mage2_idle1":["people",669,924,54,88,-26.6,-79.0,-24.6,25.4],"c_mage2_idle2":["people",725,924,54,88,-26.6,-79.0,-24.6,25.4],"c_mage2_idle3":["people",781,924,54,88,-26.6,-79.0,-24.6,25.4],"c_mage2_idle4":["people",837,924,54,88,-26.6,-79.0,-24.6,25.4],"c_mage2_idle5":["people",893,924,54,88,-26.6,-79.0,-24.6,25.4],"c_mage2_cheer0":["people",949,924,56,88,-27.6,-80.0,-25.6,26.4],"c_mage2_cheer1":["people",0,1014,55,88,-26.6,-80.0,-24.6,26.4],"c_mage2_cheer7":["people",57,1014,56,88,-28.6,-80.0,-26.6,25.4],"c_mage2_act1":["people",115,1014,53,88,-28.6,-79.0,-26.6,22.4],"c_mage2_act2":["people",170,1014,52,88,-31.6,-79.0,-29.6,18.4],"c_mage2_act3":["people",224,1014,53,88,-32.6,-79.0,-30.6,18.4],"c_mage2_act4":["people",279,1014,53,88,-32.6,-79.0,-30.6,18.4],"c_mage2_act5":["people",334,1014,53,88,-32.6,-79.0,-30.6,18.4],"c_rogue_walk4":["people",389,1014,54,87,-25.6,-78.0,-23.6,26.4],"c_rogue_idle3":["people",445,1014,54,87,-26.6,-78.0,-24.6,25.4],"c_rogue_cheer0":["people",501,1014,55,87,-26.6,-79.0,-24.6,26.4],"c_rogue_cheer1":["people",558,1014,55,87,-26.6,-79.0,-24.6,26.4],"c_rogue_cheer3":["people",615,1014,57,87,-29.6,-79.0,-27.6,25.4],"c_rogue_cheer7":["people",674,1014,57,87,-28.6,-79.0,-26.6,26.4],"c_rogue_act2":["people",733,1014,51,87,-24.6,-78.0,-22.6,24.4],"c_rogue_act6":["people",786,1014,52,87,-24.6,-78.0,-22.6,25.4],"c_blond_held1":["people",840,1014,63,87,-31.3,-77.3,-29.3,29.7],"c_beard_walk4":["people",905,1014,53,87,-24.6,-78.0,-22.6,26.4],"c_beard_idle3":["people",960,1014,54,87,-26.6,-78.0,-24.6,25.4],"c_beard_cheer0":["people",0,1104,55,87,-26.6,-79.0,-24.6,26.4],"c_beard_cheer1":["people",57,1104,55,87,-26.6,-79.0,-24.6,26.4],"c_beard_cheer3":["people",114,1104,57,87,-29.6,-79.0,-27.6,25.4],"c_beard_cheer5":["people",173,1104,55,87,-24.6,-79.0,-22.6,28.4],"c_beard_cheer7":["people",230,1104,57,87,-28.6,-79.0,-26.6,26.4],"c_beard_act7":["people",289,1104,52,87,-25.6,-78.0,-23.6,24.4],"c_mage2_walk0":["people",343,1104,57,87,-30.6,-79.0,-28.6,24.4],"c_mage2_walk5":["people",402,1104,59,87,-31.6,-78.0,-29.6,25.4],"c_mage2_cheer2":["people",463,1104,55,87,-25.6,-79.0,-23.6,27.4],"c_mage2_cheer3":["people",520,1104,57,87,-29.6,-79.0,-27.6,25.4],"c_mage2_cheer5":["people",579,1104,55,87,-24.6,-79.0,-22.6,28.4],"c_mage2_cheer6":["people",636,1104,57,87,-28.6,-79.0,-26.6,26.4],"c_mage2_sit0":["people",695,1104,53,87,-26.6,-70.0,-24.6,24.4],"c_mage2_sit3":["people",750,1104,53,87,-26.6,-70.0,-24.6,24.4],"c_rogue_walk0":["people",805,1104,51,86,-24.6,-78.0,-22.6,24.4],"c_rogue_walk2":["people",858,1104,51,86,-24.6,-79.0,-22.6,24.4],"c_rogue_walk3":["people",911,1104,53,86,-25.6,-79.0,-23.6,25.4],"c_rogue_walk5":["people",966,1104,53,86,-25.6,-77.0,-23.6,25.4],"c_rogue_cheer2":["people",0,1193,55,86,-25.6,-78.0,-23.6,27.4],"c_rogue_cheer4":["people",57,1193,56,86,-27.6,-78.0,-25.6,26.4],"c_rogue_cheer5":["people",115,1193,55,86,-24.6,-78.0,-22.6,28.4],"c_rogue_cheer6":["people",172,1193,57,86,-28.6,-78.0,-26.6,26.4],"c_rogue_act3":["people",231,1193,51,86,-22.6,-77.0,-20.6,26.4],"c_rogue_act4":["people",284,1193,52,86,-22.6,-77.0,-20.6,27.4],"c_rogue_act5":["people",338,1193,51,86,-22.6,-77.0,-20.6,26.4],"c_blond_held0":["people",391,1193,63,86,-31.3,-79.3,-29.3,29.7],"c_beard_walk0":["people",456,1193,50,86,-23.6,-78.0,-21.6,24.4],"c_beard_walk2":["people",508,1193,49,86,-23.6,-79.0,-21.6,23.4],"c_beard_walk3":["people",559,1193,52,86,-24.6,-79.0,-22.6,25.4],"c_beard_walk5":["people",613,1193,52,86,-24.6,-77.0,-22.6,25.4],"c_beard_cheer2":["people",667,1193,55,86,-25.6,-78.0,-23.6,27.4],"c_beard_cheer4":["people",724,1193,56,86,-27.6,-78.0,-25.6,26.4],"c_beard_cheer6":["people",782,1193,57,86,-28.6,-78.0,-26.6,26.4],"c_mage2_walk1":["people",841,1193,57,86,-30.6,-78.0,-28.6,24.4],"c_mage2_walk2":["people",900,1193,57,86,-31.6,-79.0,-29.6,23.4],"c_mage2_walk3":["people",959,1193,59,86,-31.6,-79.0,-29.6,25.4],"c_mage2_cheer4":["people",0,1281,56,86,-27.6,-78.0,-25.6,26.4],"c_mage2_sit2":["people",58,1281,56,86,-29.6,-69.0,-27.6,24.4],"c_rogue_walk1":["people",116,1281,51,85,-24.6,-77.0,-22.6,24.4],"c_rogue_sit0":["people",169,1281,53,85,-26.6,-69.0,-24.6,24.4],"c_rogue_sit1":["people",224,1281,55,85,-28.6,-69.0,-26.6,24.4],"c_rogue_sit2":["people",281,1281,56,85,-29.6,-69.0,-27.6,24.4],"c_blond_idle0":["people",339,1281,50,85,-24.3,-76.3,-22.3,23.7],"c_blond_idle1":["people",391,1281,50,85,-24.3,-76.3,-22.3,23.7],"c_blond_idle5":["people",443,1281,50,85,-24.3,-76.3,-22.3,23.7],"c_blond_cheer0":["people",495,1281,50,85,-24.3,-76.3,-22.3,23.7],"c_blond_cheer1":["people",547,1281,51,85,-24.3,-76.3,-22.3,24.7],"c_blond_cheer5":["people",600,1281,51,85,-23.3,-76.3,-21.3,25.7],"c_blond_cheer7":["people",653,1281,52,85,-26.3,-76.3,-24.3,23.7],"c_blond_act0":["people",707,1281,47,85,-23.3,-76.3,-21.3,21.7],"c_blond_act7":["people",756,1281,47,85,-23.3,-76.3,-21.3,21.7],"c_beard_walk1":["people",805,1281,49,85,-23.6,-77.0,-21.6,23.4],"c_beard_sit0":["people",856,1281,53,85,-26.6,-69.0,-24.6,24.4],"c_beard_sit1":["people",911,1281,55,85,-28.6,-69.0,-26.6,24.4],"c_beard_sit2":["people",0,1369,56,85,-29.6,-69.0,-27.6,24.4],"c_beard_sit3":["people",58,1369,53,85,-26.6,-69.0,-24.6,24.4],"c_beard_act1":["people",113,1369,53,85,-24.6,-76.0,-22.6,26.4],"c_beard_act6":["people",168,1369,55,85,-24.6,-76.0,-22.6,28.4],"c_mage2_sit1":["people",225,1369,55,85,-28.6,-69.0,-26.6,24.4],"c_rogue_sit3":["people",282,1369,53,84,-26.6,-69.0,-24.6,24.4],"c_blond_walk4":["people",337,1369,50,84,-23.3,-75.3,-21.3,24.7],"c_blond_walk6":["people",389,1369,47,84,-23.3,-75.3,-21.3,21.7],"c_blond_walk7":["people",438,1369,46,84,-22.3,-75.3,-20.3,21.7],"c_blond_idle2":["people",486,1369,50,84,-24.3,-75.3,-22.3,23.7],"c_blond_idle3":["people",538,1369,50,84,-24.3,-75.3,-22.3,23.7],"c_blond_idle4":["people",590,1369,50,84,-24.3,-75.3,-22.3,23.7],"c_blond_cheer2":["people",642,1369,51,84,-23.3,-75.3,-21.3,25.7],"c_blond_cheer3":["people",695,1369,53,84,-27.3,-75.3,-25.3,23.7],"c_blond_cheer4":["people",750,1369,52,84,-25.3,-75.3,-23.3,24.7],"c_blond_cheer6":["people",804,1369,53,84,-27.3,-75.3,-25.3,23.7],"c_blond_act1":["people",859,1369,46,84,-23.3,-75.3,-21.3,20.7],"c_blond_act6":["people",907,1369,47,84,-22.3,-75.3,-20.3,22.7],"c_hood_held1":["people",956,1369,61,83,-30.0,-73.5,-28.0,29.0],"c_blond_walk0":["people",0,1456,46,83,-22.3,-75.3,-20.3,21.7],"c_blond_walk1":["people",48,1456,46,83,-22.3,-74.3,-20.3,21.7],"c_blond_walk2":["people",96,1456,47,83,-23.3,-75.3,-21.3,21.7],"c_blond_walk5":["people",145,1456,48,83,-23.3,-74.3,-21.3,22.7],"c_blond_act2":["people",195,1456,46,83,-22.3,-74.3,-20.3,21.7],"c_blond_act5":["people",243,1456,47,83,-21.3,-74.3,-19.3,23.7],"c_hood_held0":["people",292,1456,61,82,-30.0,-75.5,-28.0,29.0],"c_blond_walk3":["people",355,1456,48,82,-23.3,-75.3,-21.3,22.7],"c_blond_sit0":["people",405,1456,49,82,-24.3,-67.3,-22.3,22.7],"c_blond_sit3":["people",456,1456,50,82,-25.3,-67.3,-23.3,22.7],"c_blond_act3":["people",508,1456,46,82,-20.3,-73.3,-18.3,23.7],"c_blond_act4":["people",556,1456,46,82,-20.3,-73.3,-18.3,23.7],"c_hood_idle0":["people",604,1456,49,81,-24.0,-72.5,-22.0,23.0],"c_hood_idle1":["people",655,1456,49,81,-24.0,-72.5,-22.0,23.0],"c_hood_idle2":["people",706,1456,49,81,-24.0,-72.5,-22.0,23.0],"c_hood_idle4":["people",757,1456,49,81,-24.0,-72.5,-22.0,23.0],"c_hood_idle5":["people",808,1456,49,81,-24.0,-72.5,-22.0,23.0],"c_hood_cheer0":["people",859,1456,49,81,-24.0,-72.5,-22.0,23.0],"c_hood_cheer7":["people",910,1456,52,81,-27.0,-72.5,-25.0,23.0],"c_hood_act0":["people",964,1456,49,81,-23.0,-72.5,-21.0,24.0],"c_blond_sit1":["people",0,1541,52,81,-27.3,-66.3,-25.3,22.7],"c_blond_sit2":["people",54,1541,52,81,-27.3,-66.3,-25.3,22.7],"c_beard_act5":["people",108,1541,58,81,-24.6,-72.0,-22.6,31.4],"c_hood_walk4":["people",168,1541,49,80,-23.0,-71.5,-21.0,24.0],"c_hood_walk6":["people",219,1541,48,80,-23.0,-71.5,-21.0,23.0],"c_hood_walk7":["people",269,1541,47,80,-22.0,-71.5,-20.0,23.0],"c_hood_idle3":["people",318,1541,49,80,-24.0,-71.5,-22.0,23.0],"c_hood_cheer1":["people",369,1541,50,80,-24.0,-71.5,-22.0,24.0],"c_hood_cheer3":["people",421,1541,52,80,-27.0,-71.5,-25.0,23.0],"c_hood_cheer5":["people",475,1541,50,80,-23.0,-71.5,-21.0,25.0],"c_hood_act7":["people",527,1541,50,80,-23.0,-71.5,-21.0,25.0],"c_hood_walk0":["people",579,1541,47,79,-22.0,-71.5,-20.0,23.0],"c_hood_walk2":["people",628,1541,48,79,-23.0,-71.5,-21.0,23.0],"c_hood_walk5":["people",678,1541,47,79,-23.0,-70.5,-21.0,22.0],"c_hood_cheer2":["people",727,1541,51,79,-24.0,-70.5,-22.0,25.0],"c_hood_cheer4":["people",780,1541,51,79,-25.0,-70.5,-23.0,24.0],"c_hood_cheer6":["people",833,1541,52,79,-27.0,-70.5,-25.0,23.0],"c_hood_act1":["people",887,1541,51,79,-23.0,-70.5,-21.0,26.0],"c_hood_act6":["people",940,1541,51,79,-23.0,-70.5,-21.0,26.0],"c_beard_act2":["people",0,1624,58,79,-24.6,-70.0,-22.6,31.4],"c_hood_walk1":["people",60,1624,47,78,-22.0,-70.5,-20.0,23.0],"c_hood_walk3":["people",109,1624,47,78,-23.0,-71.5,-21.0,22.0],"c_hood_sit0":["people",158,1624,49,78,-25.0,-63.5,-23.0,22.0],"c_hood_sit1":["people",209,1624,51,78,-27.0,-63.5,-25.0,22.0],"c_hood_sit2":["people",262,1624,51,78,-27.0,-63.5,-25.0,22.0],"c_hood_sit3":["people",315,1624,49,78,-25.0,-63.5,-23.0,22.0],"c_beard_act3":["people",366,1624,61,77,-24.6,-68.0,-22.6,34.4],"c_beard_act4":["people",429,1624,61,77,-24.6,-68.0,-22.6,34.4],"c_hood_act5":["people",492,1624,53,75,-22.0,-66.5,-20.0,29.0],"c_hood_act2":["people",547,1624,53,74,-22.0,-65.5,-20.0,29.0],"c_hood_act3":["people",602,1624,55,72,-22.0,-63.5,-20.0,31.0],"c_hood_act4":["people",659,1624,55,72,-22.0,-63.5,-20.0,31.0]};
var VILLAGE_IMG = { things: "img/village-hill-things.webp", people: "img/village-hill-people.webp", things_n: "img/village-hill-things-night.webp", people_n: "img/village-hill-people-night.webp" };
