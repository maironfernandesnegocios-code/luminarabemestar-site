/*
 * O Último Desejo — versão estática (Netlify Drop). Sem servidor e sem banco:
 * o progresso de cada pessoa fica salvo no próprio aparelho (localStorage).
 * Conteúdo em conteudo.js (gerado) · configuração em config.js (links, códigos, suporte).
 */
(() => {
  "use strict";
  const C = window.UD;
  const CFG = window.UD_CONFIG || {};
  const DRIP = Object.assign({}, C.drip, CFG.liberacao || {});
  const KEY = "ud:v1";
  const MAIN = "o-ultimo-desejo";

  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const main = $("#conteudo"), nav = $("#nav"), mini = $("#mini"), audio = $("#audio"), toastEl = $("#toast");

  // ───────── datas (sempre no fuso do aparelho) ─────────
  const pad = (n) => String(n).padStart(2, "0");
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => ymd(new Date());
  const parse = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
  const diffDays = (a, b) => Math.round((parse(b) - parse(a)) / 86400000);
  const ddmm = (s) => `${s.slice(8, 10)}/${s.slice(5, 7)}`;
  const mmss = (s) => { s = Math.max(0, Math.floor(s || 0)); return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`; };
  const greeting = () => { const h = new Date().getHours(); return h < 5 ? "Boa noite" : h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite"; };
  const brl = (c) => (c / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const weekStart = (s) => addDays(s, -((parse(s).getDay() + 6) % 7)); // segunda-feira
  const firstName = (n) => (n || "").trim().split(/\s+/)[0] || "";
  const dataLonga = (iso) => new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });

  // ───────── estado salvo no aparelho ─────────
  const blank = () => ({ v: 1, user: null, owned: {}, checkins: {}, done: {}, swap: {}, journeys: {}, audio: {}, sessions: [], favs: [], journal: [], points: {}, ach: [], pendingCode: null });
  let S = blank();
  function load() {
    try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || "null") || {}); } catch { S = blank(); }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* sem espaço ou modo privado */ } }

  // ───────── ícones ─────────
  const I = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>',
    map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z"/><path d="M9 4v14M15 6v14"/></svg>',
    head: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="5" height="7" rx="2"/><rect x="16" y="14" width="5" height="7" rx="2"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6c-2-1.5-5-2-8-2v15c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2Z"/><path d="M12 6v15"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg>',
    back: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 17 6 12l5-5M18 17l-5-5 5-5"/></svg>',
    fwd: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m13 17 5-5-5-5M6 17l5-5-5-5"/></svg>',
    prev: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 5v14M18 6 9 12l9 6V6Z"/></svg>',
    next: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 5v14M6 6l9 6-9 6V6Z"/></svg>',
    heart: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg>',
    heartOn: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg>',
    lock: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#dfbf83" stroke-width="1.8" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    x: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    left: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
  };
  const MOOD_ICON = { desanimado: "😔", inquieto: "😟", normal: "🙂", confiante: "😌", motivado: "🔥" };
  const OBJ_ICON = { autoconhecimento: "🪞", foco: "🎯", equilibrio: "⚖️", habitos: "🌱", prosperidade: "✨" };
  const PER_ICON = { manha: "☀️", tarde: "🌤️", noite: "🌙" };

  // ───────── utilidades de UI ─────────
  let toastT;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add("on");
    clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove("on"), 2600);
  }
  const go = (h) => { if (location.hash === h) render(); else location.hash = h; };
  const product = (slug) => C.products.find((p) => p.slug === slug);
  const track = (slug) => C.tracks.find((t) => t.slug === slug);
  const owns = (slug) => Boolean(S.owned[slug]);
  const themeVars = (p) => (p ? `style="--p:${p.theme.primary};--a:${p.theme.accent}"` : "");

  // ───────── pontos, sessões e conquistas ─────────
  const totalPoints = () => Object.values(S.points).reduce((a, b) => a + b, 0);
  function award(key, delta, label) {
    if (key in S.points) return false;
    S.points[key] = delta; save();
    toast(`+${delta} pontos · ${label}`);
    setTimeout(checkAchievements, 900);
    return true;
  }
  function markDone(key, date = today()) {
    const l = (S.done[date] ||= []);
    if (!l.includes(key)) { l.push(key); save(); }
  }
  const isDone = (key, date = today()) => (S.done[date] || []).includes(key);
  const sessionsCount = () => S.sessions.length;
  function levelFor(n) {
    let i = 0; C.levels.forEach((l, k) => { if (n >= l.sessions) i = k; });
    const nx = C.levels[i + 1];
    return { name: C.levels[i].name, next: nx, pct: nx ? Math.round(((n - C.levels[i].sessions) / (nx.sessions - C.levels[i].sessions)) * 100) : 100, remaining: nx ? nx.sessions - n : 0 };
  }
  function achValue(type) {
    if (type === "first_audio" || type === "sessions") return sessionsCount();
    if (type === "checkins") return Object.keys(S.checkins).length;
    if (type === "journal") return new Set(S.journal.map((j) => j.date.slice(0, 10))).size;
    if (type === "journeys") return C.journeys.filter((j) => Object.keys(jState(j.slug).days).length >= j.days.length).length;
    if (type === "points") return totalPoints();
    return 0;
  }
  function checkAchievements() {
    for (const a of C.achievements) {
      if (S.ach.includes(a.slug)) continue;
      if (achValue(a.type) >= a.threshold) { S.ach.push(a.slug); save(); toast(`🏅 Conquista: ${a.title}`); }
    }
  }

  // ───────── liberação diária dos áudios (como no Botox) ─────────
  const productTracks = (slug) => C.tracks.filter((t) => t.product === slug);
  function access(t) {
    const start = S.owned[t.product];
    if (!start) return { owned: false, unlocked: false };
    const i = productTracks(t.product).indexOf(t);
    const every = Number(DRIP.everyDays) || 0, initial = Number(DRIP.initial) || 0;
    const day = every === 0 || i < initial ? 0 : (i - initial + 1) * every;
    const elapsed = diffDays(start, today());
    return { owned: true, unlocked: elapsed >= day, on: addDays(start, day), inDays: day - elapsed };
  }
  const lockLabel = (a) => (a.inDays === 1 ? `Libera amanhã (${ddmm(a.on)})` : `Libera em ${a.inDays} dias (${ddmm(a.on)})`);
  const unlockedTracks = () => C.tracks.filter((t) => access(t).unlocked);

  // ───────── jornadas ─────────
  function jState(slug) { return (S.journeys[slug] ||= { days: {} }); }
  function journeyNow(j) {
    const st = jState(j.slug), n = j.days.length, t = today();
    for (let i = 1; i <= n; i++) if (st.days[i] === t) return { n: i, doneToday: true };
    for (let i = 1; i <= n; i++) if (!st.days[i]) return { n: i, doneToday: false };
    return { n: null, finished: true };
  }
  function completeJourneyDay(j, n) {
    const st = jState(j.slug);
    if (st.days[n]) return;
    st.days[n] = today(); save();
    if (Object.keys(st.days).length >= j.days.length) award(`journey:${j.slug}`, C.points.journey, `${j.title} concluída`);
  }

  // ───────── ritual do dia ─────────
  function moodTheme(m) { return (C.moods.find((x) => x.id === m) || {}).theme || null; }
  function pickTrack(list, prefer, mood) {
    if (!list.length) return null;
    const u = S.user || {};
    if (prefer && !mood) { const t = list.find((x) => x.slug === prefer); if (t) return t; }
    const theme = moodTheme(mood), budget = Math.max(3, (u.minutes || 10) - 2) * 60;
    return list.map((t, k) => {
      let s = 0;
      if (theme && t.themes.includes(theme)) s += 10;
      if (u.objective && t.objectives.includes(u.objective)) s += 4;
      if (t.periods.includes(u.period) || t.periods.includes("qualquer")) s += 2;
      s += t.seconds <= budget ? 3 : -Math.ceil((t.seconds - budget) / 60);
      if (prefer && t.slug === prefer) s += 2;
      return { t, s, k };
    }).sort((a, b) => b.s - a.s || a.k - b.k)[0].t;
  }
  function ritual() {
    const j = C.journeys[0];
    const now = journeyNow(j);
    let content, label;
    if (now.n) { content = j.days[now.n - 1]; label = `Dia ${now.n} · ${content.title}`; }
    else { content = C.editorial.find((e) => e.weekday === new Date().getDay()) || C.editorial[0]; label = content.title; }
    const mood = S.checkins[today()] || null;
    const list = unlockedTracks();
    const chosen = S.swap[today()] ? track(S.swap[today()]) : null;
    const tr = chosen && access(chosen).unlocked ? chosen : pickTrack(list, content.audio, mood);
    const steps = [
      { key: "msg", kind: "Mensagem", sec: 30 },
      { key: "checkin", kind: "Check-in", sec: 30, optional: true },
      { key: "audio", kind: "Áudio", sec: tr ? tr.seconds : 0 },
      { key: "mission", kind: "Missão", sec: 120 },
      { key: "reflection", kind: "Reflexão", sec: 60 },
    ];
    const done = (s) => (s.key === "checkin" ? Boolean(mood) : isDone(s.key));
    const required = steps.filter((s) => !s.optional);
    const complete = required.every(done);
    return { j, now, content, label, mood, track: tr, steps, done, complete, minutes: Math.max(1, Math.round(steps.reduce((a, s) => a + s.sec, 0) / 60)) };
  }
  function maybeFinishRitual() {
    const r = ritual();
    if (!r.complete || isDone("ritual")) return false;
    markDone("ritual");
    if (r.now.n && !r.now.doneToday) completeJourneyDay(r.j, r.now.n);
    return true;
  }

  // ───────── player (um único <audio> para o app inteiro) ─────────
  const P = { slug: null, queue: [], listened: 0, lastT: 0, rate: 1, repeat: false, sleepAt: null, timerIdx: 0, resumeAt: 0, saveT: 0 };
  function loadTrack(slug, autoplay = true, queue) {
    const t = track(slug);
    if (!t || !access(t).unlocked) { toast("Esse áudio ainda não foi liberado."); return; }
    if (P.slug !== slug) {
      const st = S.audio[slug] || {};
      P.slug = slug; P.lastT = 0; P.listened = st.ld === today() ? st.listened || 0 : 0;
      P.queue = queue || productTracks(t.product).filter((x) => access(x).unlocked).map((x) => x.slug);
      audio.src = t.file;
      audio.playbackRate = P.rate;
      const saved = st.pos || 0;
      P.resumeAt = saved > 3 && saved < t.seconds - 5 ? saved : 0;
      if ("mediaSession" in navigator) {
        const p = product(t.product);
        navigator.mediaSession.metadata = new MediaMetadata({ title: t.title, artist: p.title, album: "O Último Desejo", artwork: [{ src: p.cover, sizes: "512x512", type: "image/webp" }] });
      }
    }
    if (autoplay) audio.play().catch(() => toast("Toque no play para ouvir."));
    sync();
  }
  function savePos() {
    if (!P.slug) return;
    const a = (S.audio[P.slug] ||= {});
    a.pos = Math.floor(audio.currentTime || 0); a.listened = P.listened; a.ld = today(); save();
  }
  function onProgress() {
    const t = track(P.slug); if (!t) return;
    const cur = audio.currentTime, d = cur - P.lastT;
    // só conta o que foi realmente ouvido: pular a barra não vale
    if (!audio.paused && d > 0 && d <= 1.5 * audio.playbackRate + 0.6) P.listened += d;
    P.lastT = cur;
    if (P.sleepAt && Date.now() >= P.sleepAt) { P.sleepAt = null; audio.pause(); toast("Timer encerrado. Bom descanso."); }
    const dur = audio.duration || t.seconds;
    if (P.listened >= 0.9 * dur) finishSession(t);
    if (Date.now() - P.saveT > 5000) { P.saveT = Date.now(); savePos(); }
    sync();
  }
  function finishSession(t) {
    const key = `session:${t.slug}:${today()}`;
    if (key in S.points) return;
    S.sessions.push({ slug: t.slug, date: today(), seconds: t.seconds });
    (S.audio[t.slug] ||= {}).done = true;
    award(key, C.points.session, "sessão concluída");
    const r = ritual();
    if (r.track && r.track.slug === t.slug) { markDone("audio"); if (maybeFinishRitual()) toast("Ritual de hoje concluído ✨"); }
    if (location.hash.startsWith("#/ritual")) render();
  }
  audio.addEventListener("timeupdate", onProgress);
  audio.addEventListener("play", () => { P.lastT = audio.currentTime; sync(); });
  audio.addEventListener("pause", () => { savePos(); sync(); });
  audio.addEventListener("loadedmetadata", () => { if (P.resumeAt) { audio.currentTime = P.resumeAt; P.lastT = P.resumeAt; P.resumeAt = 0; } sync(); });
  audio.addEventListener("ended", () => {
    const a = (S.audio[P.slug] ||= {}); a.pos = 0; save();
    if (P.repeat) { audio.currentTime = 0; P.lastT = 0; audio.play(); }
    sync();
  });
  audio.addEventListener("error", () => toast("Não foi possível carregar o áudio. Verifique a internet."));
  if ("mediaSession" in navigator) {
    navigator.mediaSession.setActionHandler("play", () => audio.play());
    navigator.mediaSession.setActionHandler("pause", () => audio.pause());
    navigator.mediaSession.setActionHandler("seekbackward", () => { audio.currentTime = Math.max(0, audio.currentTime - 15); P.lastT = audio.currentTime; });
    navigator.mediaSession.setActionHandler("seekforward", () => { audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 15); P.lastT = audio.currentTime; });
  }
  function step(dir) {
    const i = P.queue.indexOf(P.slug), n = P.queue[i + dir];
    if (n) { loadTrack(n, true, P.queue); if (location.hash.startsWith("#/audio/")) go(`#/audio/${n}`); }
  }

  /** Atualiza só os pedaços da tela que dependem do tempo do áudio (sem redesenhar tudo). */
  function sync() {
    const t = track(P.slug);
    const playing = t && !audio.paused;
    const cur = audio.currentTime || 0, dur = audio.duration || (t ? t.seconds : 0);
    document.querySelectorAll("[data-pos]").forEach((e) => { e.textContent = mmss(cur); });
    document.querySelectorAll("[data-dur]").forEach((e) => { e.textContent = mmss(dur); });
    document.querySelectorAll("[data-seek]").forEach((e) => { if (document.activeElement !== e) { e.max = String(dur || 1); e.value = String(cur); } });
    document.querySelectorAll("[data-pp]").forEach((e) => { e.innerHTML = playing ? I.pause : I.play; e.setAttribute("aria-label", playing ? "Pausar" : "Tocar"); });
    document.querySelectorAll(".wave").forEach((w) => {
      const bars = w.children, k = dur ? Math.floor((cur / dur) * bars.length) : 0;
      for (let i = 0; i < bars.length; i++) bars[i].classList.toggle("on", i < k);
    });
    document.querySelectorAll("[data-heard]").forEach((e) => {
      const pct = dur ? Math.min(100, Math.round((P.listened / dur) * 100)) : 0;
      e.style.width = pct + "%";
    });
    // mini player
    const onPlayer = location.hash === `#/audio/${P.slug}`;
    if (!t || onPlayer) { mini.innerHTML = ""; return; }
    const p = product(t.product);
    if (!mini.firstChild || mini.dataset.slug !== t.slug) {
      mini.dataset.slug = t.slug;
      mini.innerHTML = `<div class="box"><a href="#/audio/${t.slug}" class="row grow" aria-label="Abrir player"><img src="${p.thumb}" alt=""><span class="grow"><span class="ellipsis" style="display:block;font-weight:600">${esc(t.title)}</span><span class="small dim"><span data-pos></span> / <span data-dur></span></span></span></a><button class="pp" data-act="pp" data-pp></button><button class="cbtn" data-act="close-mini" aria-label="Fechar player">${I.x}</button></div>`;
      sync();
    }
  }
  mini.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]"); if (!b) return;
    if (b.dataset.act === "pp") { audio.paused ? audio.play() : audio.pause(); }
    if (b.dataset.act === "close-mini") { audio.pause(); savePos(); P.slug = null; audio.removeAttribute("src"); audio.load(); mini.innerHTML = ""; mini.dataset.slug = ""; }
  });

  // ───────── telas ─────────
  const brand = (big = true) => `<div class="brand"><div class="k">O Último</div><div class="t" ${big ? "" : 'style="font-size:2.3rem"'}>Desejo</div><div class="l"></div></div>`;

  function viewEntrar() {
    return `<div class="fade" style="min-height:80dvh;display:flex;flex-direction:column;justify-content:center">
      ${brand()}
      <p class="center muted mt3">Digite seu e-mail para entrar. Use sempre o mesmo: é com ele que você se identifica no app.</p>
      <form id="f-entrar" class="mt3" novalidate>
        <label class="lbl" for="email">Seu e-mail</label>
        <input id="email" class="field" type="email" inputmode="email" autocomplete="email" placeholder="voce@exemplo.com" required>
        <p id="err" class="alert alert-err mt2" role="alert" hidden></p>
        <button class="btn btn-primary btn-lg btn-block mt2" type="submit">Entrar</button>
      </form>
      <p class="center xs dim mt3">Seu progresso fica salvo neste aparelho.</p>
    </div>`;
  }

  // ───────── instalar o app (primeira tela de quem abre no navegador) ─────────
  const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  const UA = navigator.userAgent;
  const isIOS = /iphone|ipad|ipod/i.test(UA) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const inAppBrowser = /Instagram|FBAN|FBAV|FB_IAB|Line\/|TikTok|musical_ly|Snapchat/i.test(UA);
  const iosNotSafari = isIOS && /CriOS|FxiOS|EdgiOS|OPiOS|GSA\//.test(UA);
  let installed = false;
  const shareIco = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m8 7 4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>`;
  const plusIco = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>`;
  const iStep = (n, html) => `<li class="ist"><span class="isn">${n}</span><span class="grow">${html}</span></li>`;

  function viewInstalar() {
    const skip = `<button class="btn btn-ghost btn-block mt3 small" data-act="install-skip">Continuar sem instalar</button>`;
    const head = `${brand()}
      <img src="icons/icon-192.png" alt="" class="iapp mt4">
      <h1 class="center mt3" style="font-size:1.9rem">Coloque o app na tela do seu celular</h1>
      <p class="center muted mt2">É só um toque. Depois, o Último Desejo abre direto pelo ícone, como qualquer aplicativo.</p>`;
    let body;
    if (installed) {
      body = `<div class="card mt4 center"><p style="font-size:2rem">✨</p><b>Pronto! O ícone já está na sua tela.</b><p class="small muted mt1">Feche esta página e abra o app pelo ícone do Último Desejo.</p></div>
        <button class="btn btn-secondary btn-block mt3" data-act="install-skip">Continuar por aqui mesmo</button>`;
      return `<div class="fade" style="min-height:80dvh;display:flex;flex-direction:column;justify-content:center">${head}${body}</div>`;
    }
    if (inAppBrowser) {
      body = `<div class="card mt4"><b>Abra no navegador primeiro</b><ol class="isteps mt2">
        ${iStep(1, `Toque nos <b>três pontinhos</b> (⋯ ou ⋮) no canto da tela.`)}
        ${iStep(2, `Escolha <b>“Abrir no navegador”</b>${isIOS ? " (Safari)" : " (Chrome)"}.`)}
        ${iStep(3, `Lá, você coloca o app na tela com um toque.`)}</ol></div>`;
    } else if (deferredInstall) {
      body = `<button class="btn btn-primary btn-lg btn-block mt4 pulse" data-act="install">${plusIco} Adicionar à tela inicial</button>`;
    } else if (isIOS) {
      body = `<div class="card mt4"><ol class="isteps">
        ${iStep(1, `Toque no botão <b>Compartilhar</b> <span class="gold iico">${shareIco}</span> ${iosNotSafari ? "(no topo ou no rodapé)" : "na barra de baixo do Safari"}.`)}
        ${iStep(2, `Role a lista e toque em <b>“Adicionar à Tela de Início”</b> <span class="gold iico">${plusIco}</span>.`)}
        ${iStep(3, `Toque em <b>Adicionar</b>. Pronto: o ícone aparece na sua tela.`)}</ol></div>
        ${iosNotSafari ? "" : `<p class="center gold mt3 bounce" aria-hidden="true">↓ o botão Compartilhar fica aqui embaixo ↓</p>`}`;
    } else {
      body = `<div class="card mt4"><ol class="isteps">
        ${iStep(1, `Toque no menu <b>⋮</b> no canto de cima do navegador.`)}
        ${iStep(2, `Toque em <b>“Instalar app”</b> ou <b>“Adicionar à tela inicial”</b>.`)}
        ${iStep(3, `Confirme. Pronto: o ícone aparece na sua tela.`)}</ol></div>`;
    }
    return `<div class="fade" style="min-height:80dvh;display:flex;flex-direction:column;justify-content:center">${head}${body}${skip}</div>`;
  }

  // quiz de boas-vindas: 5 perguntas, a primeira é o nome
  const Q = { step: 0, name: "", mood: null, objective: null, minutes: null };
  function viewQuiz() {
    const total = 5, s = Q.step, f = firstName(Q.name);
    if (s === 5) {
      return `<div class="fade center" style="min-height:80dvh;display:flex;flex-direction:column;justify-content:center">
        ${brand()}<h1 class="mt4" style="font-size:2.4rem">Tudo pronto, ${esc(f)}</h1>
        <p class="muted mt2" style="font-size:1.1rem">Seu primeiro ritual já foi montado com as suas respostas. Que tal começar agora?</p>
        <a href="#/ritual" class="btn btn-primary btn-lg btn-block mt4 pulse">Começar a primeira sessão</a>
        <a href="#/inicio" class="btn btn-secondary btn-block mt2">Ir para o início</a>
        <div style="text-align:left">${comunidadeCard()}</div>
        ${installHint()}</div>`;
    }
    const head = `<div class="row">${s > 0 ? `<button class="cbtn" data-act="q-back" aria-label="Voltar" style="margin-left:-12px">${I.left}</button>` : '<span style="width:24px"></span>'}
      <div class="bar grow" role="progressbar" aria-valuenow="${(s + 1) * 20}" aria-valuemin="0" aria-valuemax="100" aria-label="Progresso do quiz"><i style="width:${(s + 1) * 20}%"></i></div>
      <span class="small dim" style="width:52px;text-align:right">${s + 1} de ${total}</span></div>`;
    const opt = (act, id, on, icon, label, sub) => `<button type="button" class="opt" data-act="${act}" data-v="${id}" aria-pressed="${on}"><span class="em" aria-hidden="true">${icon || ""}</span><span>${esc(label)}${sub ? `<span class="sub">${esc(sub)}</span>` : ""}</span></button>`;
    let body = "";
    if (s === 0) body = `<form id="f-nome">${brand(false)}<label for="nome" class="serif mt4" style="display:block;font-size:1.9rem">Antes de começar: qual é o seu nome?</label>
      <p class="dim mt1">É assim que o app vai falar com você todos os dias.</p>
      <input id="nome" class="field mt3" maxlength="60" autocomplete="given-name" enterkeyhint="next" placeholder="Seu nome ou apelido" value="${esc(Q.name)}">
      <button class="btn btn-primary btn-lg btn-block mt3" type="submit">Continuar</button></form>`;
    if (s === 1) body = `<fieldset style="border:0;padding:0;margin:0"><legend class="serif" style="font-size:1.9rem">Prazer, ${esc(f)}! Como você está se sentindo hoje?</legend><div class="opts">
      ${C.moods.map((m) => opt("q-mood", m.id, Q.mood === m.id, MOOD_ICON[m.id], m.label)).join("")}</div></fieldset>`;
    if (s === 2) body = `<fieldset style="border:0;padding:0;margin:0"><legend class="serif" style="font-size:1.9rem">O que você mais quer atrair para a sua vida agora?</legend><div class="opts">
      ${C.objectives.map((o) => opt("q-obj", o.id, Q.objective === o.id, OBJ_ICON[o.id], o.label)).join("")}</div></fieldset>`;
    if (s === 3) body = `<fieldset style="border:0;padding:0;margin:0"><legend class="serif" style="font-size:1.9rem">Quanto tempo por dia você consegue reservar para você?</legend><div class="opts">
      ${[[5, "Um respiro rápido"], [10, "O ponto ideal"], [15, "Um mergulho completo"]].map(([m, h]) => opt("q-min", m, Q.minutes === m, "", `${m} minutos`, h)).join("")}</div></fieldset>`;
    if (s === 4) body = `<fieldset style="border:0;padding:0;margin:0"><legend class="serif" style="font-size:1.9rem">E qual é o melhor momento do seu dia?</legend><div class="opts">
      ${C.periods.map((p) => opt("q-per", p.id, false, PER_ICON[p.id], p.label)).join("")}</div>
      <p class="small dim mt2">É o horário em que o seu ritual vai estar te esperando.</p></fieldset>`;
    return `<div style="min-height:88dvh;display:flex;flex-direction:column">${head}
      <div class="fade" style="flex:1;display:flex;flex-direction:column;justify-content:center;padding:28px 0">${body}</div>
      ${s > 0 ? '<button class="btn btn-ghost small" data-act="q-skip">Pular o resto</button>' : ""}</div>`;
  }
  function finishQuiz(period) {
    const u = S.user;
    u.name = Q.name.trim(); u.objective = Q.objective; u.minutes = Q.minutes || 10; u.period = period || u.period || "manha"; u.onboarded = true;
    if (Q.mood) { S.checkins[today()] = Q.mood; award(`checkin:${today()}`, C.points.checkin, "check-in"); }
    save();
  }

  function installHint() {
    if (window.matchMedia("(display-mode: standalone)").matches) return "";
    if (deferredInstall) return `<div class="card mt3" style="text-align:left"><b>Instale o app no seu celular</b><p class="small muted mt1">Ele abre direto da tela inicial, como um aplicativo.</p><button class="btn btn-secondary btn-sm mt2" data-act="install">Instalar app</button></div>`;
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    return `<div class="card mt3" style="text-align:left"><b>Coloque o app na tela inicial</b><p class="small muted mt1">${ios ? "No Safari, toque em Compartilhar (□↑) e depois em “Adicionar à Tela de Início”." : "No Chrome, toque no menu ⋮ e depois em “Instalar app” ou “Adicionar à tela inicial”."}</p></div>`;
  }

  // "Acelere seus resultados!": upsells e order bumps da Cakto
  function acelereBlock() {
    const L = CFG.acelere || []; if (!L.length) return "";
    if (!S.acelereStart) { S.acelereStart = Date.now(); save(); }
    const left = S.acelereStart + 864e5 - Date.now();
    const timer = left > 0 ? `<div class="acl-timer mt2" data-ate="${S.acelereStart + 864e5}"><span class="acl-clock" data-clock>${hms(left)}</span>
        <p class="small mt1">Essa é a última oportunidade de encurtar totalmente o tempo de chegada da sua nova vida!</p></div>` : "";
    return `<section class="mt4" aria-labelledby="acl"><h2 id="acl">Acelere seus resultados!</h2>${timer}
      <p class="small dim mt1">Se você já comprou algum destes, é só ignorar: ele já está liberado para você.</p>
      ${L.map((x) => `<a href="${esc(x.link)}" target="_blank" rel="noopener" class="card acl mt2 ${x.destaque ? "acl-hot" : ""}">
        <span class="acl-e" aria-hidden="true">${x.emoji || "✨"}</span>
        <span class="grow">${x.destaque ? '<span class="tag">Combo · 30% OFF</span><br>' : ""}<b>${esc(x.titulo)}</b><br><span class="small muted">${esc(x.linha || "")}</span><br>
          <span class="small">${x.de ? `<s class="dim">${esc(x.de)}</s> ` : ""}<b class="gold">${esc(x.preco)}</b></span></span>
        <span class="gold acl-go" aria-hidden="true">→</span></a>`).join("")}
    </section>`;
  }
  const hms = (ms) => { const t = Math.max(0, Math.floor(ms / 1000)); return `${pad(Math.floor(t / 3600))}:${pad(Math.floor(t / 60) % 60)}:${pad(t % 60)}`; };
  setInterval(() => {
    document.querySelectorAll(".acl-timer").forEach((el) => {
      const left = Number(el.dataset.ate) - Date.now();
      if (left <= 0) { el.remove(); return; }
      el.querySelector("[data-clock]").textContent = hms(left);
    });
  }, 1000);
  function comunidadeCard() {
    const url = CFG.comunidade; if (!url) return "";
    return `<a href="${esc(url)}" target="_blank" rel="noopener" class="card wa-card mt3"><span class="wa-ico">${WA_ICO}</span>
      <span class="grow"><b>Entre no grupo do Último Desejo</b><br><span class="small">Converse com quem está no mesmo caminho que você.</span></span>
      <span class="wa-btn">Entrar</span></a>`;
  }

  function weekCard() {
    const t = today(), ws = weekStart(t), L = ["S", "T", "Q", "Q", "S", "S", "D"];
    let on = 0;
    const cells = L.map((l, i) => {
      const d = addDays(ws, i), act = (S.done[d] || []).length > 0 || Boolean(S.checkins[d]);
      if (act) on++;
      return `<div><div class="d">${l}</div><div class="n ${act ? "on" : ""} ${d === t ? "today" : ""}">${parse(d).getDate()}</div></div>`;
    }).join("");
    return `<div class="card"><div class="between"><b>${on} ${on === 1 ? "dia" : "dias"} de presença nesta semana</b><a class="small gold" href="#/perfil">Relatório</a></div><div class="week">${cells}</div></div>`;
  }

  function viewInicio() {
    const u = S.user, r = ritual(), lv = levelFor(sessionsCount());
    const stepChips = r.steps.map((s) => `<span class="chip ${r.done(s) ? "done" : ""}">${r.done(s) ? "✓ " : ""}${s.kind}</span>`).join("");
    const started = r.steps.some(r.done);
    const novidade = C.tracks.find((t) => { const a = access(t); return a.unlocked && a.on === today() && diffDays(S.owned[t.product], today()) > 0; });
    const offer = C.products.find((p) => p.kind !== "main" && !owns(p.slug));
    return `<div class="fade">
      <div class="eyebrow">O Último Desejo</div>
      <h1 class="mt1">${greeting()}${u.name ? `, ${esc(firstName(u.name))}` : ""}</h1>
      <p class="muted">${r.complete ? "Ritual de hoje concluído. Volte amanhã para o próximo passo." : "Seu ritual de hoje está pronto."}</p>
      ${comunidadeCard()}
      <div class="mt3">${weekCard()}</div>
      <div class="card mt2">
        <p class="small dim">${new Date().getHours() >= 18 ? "🌙" : "☀️"} Ritual de hoje · ${r.minutes} min</p>
        <h2 class="mt1">${esc(r.label)}</h2>
        <p class="muted small">${r.now.n ? esc(r.j.title) : "Agenda da semana"}</p>
        <div class="chips mt2">${stepChips}</div>
        ${r.complete ? `<a href="#/ritual" class="btn btn-secondary btn-block mt3">Rever o ritual de hoje</a>`
          : `<a href="#/ritual" class="btn btn-primary btn-lg btn-block mt3 ${started ? "" : "pulse"}">${started ? "Continuar" : "Iniciar sessão"}</a>`}
      </div>
      ${novidade ? `<a href="#/audio/${novidade.slug}" class="card mt2 row" style="display:flex"><span style="font-size:1.6rem">🎧</span><span class="grow"><span class="small gold">Liberado hoje</span><br><b>${esc(novidade.title)}</b></span></a>` : ""}
      <div class="card mt2"><div class="between"><span><span class="small dim">Nível</span><br><b class="serif" style="font-size:1.5rem;color:var(--gold)">${lv.name}</b></span><span class="right"><span class="small dim">Pontos</span><br><b>${totalPoints()}</b></span></div>
        <div class="bar mt2"><i style="width:${lv.pct}%"></i></div>
        <p class="small dim mt1">${lv.next ? `Faltam ${lv.remaining} ${lv.remaining === 1 ? "sessão" : "sessões"} para ${lv.next.name}` : "Você chegou ao nível máximo"}</p></div>
      ${offer && r.complete ? `<aside class="prod mt2" aria-label="Recomendação" ${themeVars(offer)}><a href="#/loja/${offer.slug}" style="display:block"><img src="${offer.thumb}" alt=""><div class="in"><span class="small dim">Para ir além</span><h3 class="mt1">${esc(offer.title)}</h3><p class="small muted mt1">${esc(offer.subtitle)}</p><p class="mt2" style="color:var(--a);font-weight:600">Conhecer →</p></div></a></aside>` : ""}
      ${acelereBlock()}
      ${installHint()}
    </div>`;
  }

  // ritual em etapas
  let RS = null; // etapa aberta
  function viewRitual() {
    const r = ritual();
    const order = ["msg", "checkin", "audio", "mission", "reflection"];
    if (RS === null) RS = r.complete ? "fim" : order.find((k) => !r.done(r.steps.find((s) => s.key === k))) || "fim";
    const idx = RS === "fim" ? 5 : order.indexOf(RS);
    const bars = order.map((k, i) => `<i class="${i < idx || (RS === "fim") ? "on" : ""}"></i>`).join("");
    const head = `<div class="between"><a href="#/inicio" class="cbtn" aria-label="Sair do ritual" style="margin-left:-12px">${I.x}</a><span class="small dim">${esc(r.label)}</span><span style="width:36px"></span></div><div class="steps">${bars}</div>`;
    const c = r.content;
    let body = "";
    if (RS === "msg") body = `<p class="eyebrow">Mensagem do dia${r.now.n ? ` · ${esc(c.phase || "")}` : ""}</p><h1 class="mt2">${esc(c.title)}</h1><p class="big mt3">${esc(c.message)}</p>
      <button class="btn btn-primary btn-lg btn-block mt4" data-act="r-msg">Li</button>`;
    if (RS === "checkin") body = `<p class="eyebrow">Check-in</p><h1 class="mt2">Como você está agora?</h1><p class="muted mt1">Opcional — ajuda a escolher o áudio de hoje.</p>
      <div class="opts" role="radiogroup" aria-label="Como você está">${C.moods.map((m) => `<button class="opt" role="radio" aria-checked="${r.mood === m.id}" data-act="r-mood" data-v="${m.id}"><span class="em" aria-hidden="true">${MOOD_ICON[m.id]}</span>${esc(m.label)}</button>`).join("")}</div>
      <button class="btn btn-ghost btn-block mt2" data-act="r-next" data-v="audio">${r.mood ? "Próximo →" : "Pular"}</button>`;
    if (RS === "audio") {
      const t = r.track;
      if (!t) body = `<p class="muted">Nenhum áudio liberado ainda.</p><button class="btn btn-primary btn-block mt3" data-act="r-next" data-v="mission">Próximo</button>`;
      else {
        const p = product(t.product), mine = P.slug === t.slug, ok = isDone("audio");
        const mood = C.moods.find((m) => m.id === r.mood);
        body = `<p class="eyebrow">Áudio${mood ? ` · escolhido para quem está ${esc(mood.label.toLowerCase())}` : ""}</p>
          <div class="cover-lg mt3" style="width:min(200px,55vw)"><img src="${p.cover}" alt=""></div>
          <h1 class="center mt3">${esc(t.title)}</h1><p class="center muted mt1">${esc(t.description)}</p>
          ${mine ? `<div class="mt3"><input type="range" data-seek min="0" step="1" aria-label="Posição"><div class="between small dim mt1"><span data-pos>00:00</span><span data-dur>${mmss(t.seconds)}</span></div></div>
            <div class="controls"><button class="play" data-act="pp" data-pp></button></div>` : ""}
          ${ok ? `<p class="alert alert-ok mt3 center">Sessão concluída ✓</p><button class="btn btn-primary btn-lg btn-block mt2" data-act="r-next" data-v="mission">Próximo →</button>`
            : `${mine ? "" : `<button class="btn btn-primary btn-lg btn-block mt3" data-act="r-play" data-v="${t.slug}">Ouvir agora</button>`}
              <p class="small dim center mt2">Ouça até o fim para seguir (pelo menos 90%).</p>
              <div class="bar mt1"><i data-heard style="width:0%"></i></div>
              <button class="btn btn-ghost btn-block mt2 small" data-act="r-swap" data-v="${t.slug}">Trocar áudio</button>`}`;
      }
    }
    if (RS === "mission") body = `<p class="eyebrow">Missão do dia</p><h1 class="mt2">${esc(c.title)}</h1><p class="big mt3">${esc(c.mission)}</p>
      ${isDone("mission") ? `<p class="alert alert-ok mt3">Missão feita ✓</p><button class="btn btn-primary btn-lg btn-block mt2" data-act="r-next" data-v="reflection">Próximo →</button>`
        : `<button class="btn btn-primary btn-lg btn-block mt4" data-act="r-mission">Feito</button><button class="btn btn-ghost btn-block mt1" data-act="r-next" data-v="reflection">Faço mais tarde</button>`}`;
    if (RS === "reflection") body = `<p class="eyebrow">Reflexão</p><h1 class="mt2">${esc(c.reflection)}</h1>
      <label class="lbl mt3" for="refl">Escreva com calma. Fica só no seu diário, neste aparelho.</label>
      <textarea id="refl" class="field" placeholder="O que veio à mente…"></textarea>
      <button class="btn btn-primary btn-lg btn-block mt3" data-act="r-refl">Salvar e concluir</button>
      <button class="btn btn-ghost btn-block mt1" data-act="r-refl-skip">Concluir sem escrever</button>`;
    if (RS === "fim") {
      const pend = r.steps.filter((s) => !s.optional && !r.done(s));
      body = pend.length
        ? `<h1 class="center mt4">Quase lá</h1><p class="center muted mt2">Falta${pend.length > 1 ? "m" : ""}: ${pend.map((s) => s.kind.toLowerCase()).join(", ")}.</p>
           ${pend.map((s) => `<button class="btn btn-secondary btn-block mt2" data-act="r-next" data-v="${s.key}">Fazer ${s.kind.toLowerCase()}</button>`).join("")}
           <a href="#/inicio" class="btn btn-ghost btn-block mt2">Voltar ao início</a>`
        : `<div class="center mt4"><div style="font-size:3rem">✨</div><h1 class="mt2">Ritual concluído</h1>
           <p class="muted mt2">${r.now.n ? `Dia ${r.now.n} de ${r.j.days.length} da jornada.` : "Você cumpriu o ritual de hoje."} Amanhã tem o próximo passo.</p>
           <p class="mt2"><b>${totalPoints()}</b> pontos no total</p>
           <a href="#/inicio" class="btn btn-primary btn-lg btn-block mt4">Voltar ao início</a>
           <a href="#/diario" class="btn btn-secondary btn-block mt2">Abrir meu diário</a></div>`;
    }
    return `<div>${head}<div class="fade" data-step="${RS}">${body}</div></div>`;
  }

  function viewJornada() {
    const list = C.journeys.map((j) => {
      const p = product(j.product), mine = owns(j.product), st = jState(j.slug), n = Object.keys(st.days).length, pct = Math.round((n / j.days.length) * 100);
      return `<a href="${mine ? `#/jornada/${j.slug}` : `#/loja/${j.product}`}" class="prod mt2" style="display:block" ${themeVars(p)}>
        <img src="${p.thumb}" alt="" style="${mine ? "" : "filter:grayscale(.8) brightness(.6)"}"><div class="in">
        <span class="small dim">${esc(p.title)}</span><h3 class="mt1">${esc(j.title)}</h3><p class="small muted mt1">${esc(j.description)}</p>
        ${mine ? `<div class="bar mt2"><i style="width:${pct}%"></i></div><p class="small dim mt1">${n} de ${j.days.length} dias</p>`
          : `<p class="mt2 small" style="color:var(--a);font-weight:600">🔒 Disponível com o ${esc(p.title)} →</p>`}</div></a>`;
    }).join("");
    return `<div class="fade"><div class="eyebrow">Jornadas</div><h1 class="mt1">Um passo por dia</h1><p class="muted">Perdeu um dia? Sem problema: você continua de onde parou.</p>${list}</div>`;
  }
  function viewJornadaDetalhe(slug, dayN) {
    const j = C.journeys.find((x) => x.slug === slug);
    if (!j || !owns(j.product)) return viewNaoEncontrada();
    const st = jState(slug), now = journeyNow(j), p = product(j.product);
    if (dayN) {
      const n = Number(dayN), d = j.days[n - 1]; if (!d) return viewNaoEncontrada();
      const done = Boolean(st.days[n]), cur = now.n === n && !now.doneToday;
      const t = track(d.audio), a = t ? access(t) : null;
      return `<div class="fade" ${themeVars(p)}><a href="#/jornada/${slug}" class="small dim">← ${esc(j.title)}</a>
        <p class="eyebrow mt3">Dia ${n} · ${esc(d.phase || "")}</p><h1 class="mt1">${esc(d.title)}</h1>
        <div class="card mt3"><p class="small gold">Mensagem</p><p class="mt1">${esc(d.message)}</p></div>
        ${t ? `<div class="card mt2"><p class="small gold">Áudio sugerido</p>${a.unlocked ? `<a href="#/audio/${t.slug}" class="link">${esc(t.title)} →</a>` : `<p class="muted">${esc(t.title)} · <span class="gold">${lockLabel(a)}</span></p>`}</div>` : ""}
        <div class="card mt2"><p class="small gold">Missão</p><p class="mt1">${esc(d.mission)}</p></div>
        <div class="card mt2"><p class="small gold">Reflexão</p><p class="mt1">${esc(d.reflection)}</p></div>
        ${done ? `<p class="alert alert-ok mt3 center">Dia concluído em ${ddmm(st.days[n])} ✓</p>`
          : cur ? (j.product === MAIN ? `<a href="#/ritual" class="btn btn-primary btn-lg btn-block mt3">Fazer no ritual de hoje</a>` : `<button class="btn btn-primary btn-lg btn-block mt3" data-act="j-done" data-j="${slug}" data-n="${n}">Concluir este dia</button>`)
          : `<p class="small dim center mt3">${now.doneToday && now.n + 1 === n ? "Libera amanhã: um passo por dia." : "Conclua os dias anteriores para chegar aqui."}</p>`}
      </div>`;
    }
    const n = Object.keys(st.days).length;
    const days = j.days.map((d, i) => {
      const k = i + 1, done = Boolean(st.days[k]), cur = now.n === k;
      return `<a href="#/jornada/${slug}/${k}" class="day ${done ? "done" : ""} ${cur ? "cur" : ""}"><span class="num">${done ? "✓" : k}</span><span class="grow"><b>${esc(d.title)}</b><br><span class="small dim">${esc(d.phase || "")}</span></span>${cur && !now.doneToday ? '<span class="small gold">Hoje</span>' : ""}</a>`;
    }).join("");
    return `<div class="fade" ${themeVars(p)}><a href="#/jornada" class="small dim">← Jornadas</a><h1 class="mt2">${esc(j.title)}</h1><p class="muted">${esc(j.description)}</p>
      <div class="bar mt3"><i style="width:${Math.round((n / j.days.length) * 100)}%"></i></div><p class="small dim mt1">${n} de ${j.days.length} dias concluídos</p>
      <div class="mt3">${days}</div></div>`;
  }

  let AF = "todos"; // filtro da biblioteca
  function trackRow(t) {
    const a = access(t), p = product(t.product), fav = S.favs.includes(t.slug);
    const tags = t.themes.slice(0, 2).map((x) => `#${esc(C.themeLabel[x] || x)}`).join(" ");
    if (!a.owned) return `<a href="#/loja/${t.product}" class="track locked"><span class="cov"><img src="${p.thumb}" alt=""><span>${I.lock}</span></span><span class="grow"><span class="t">${esc(t.title)}</span><br><span class="small dim">Parte do ${esc(p.title)}</span></span></a>`;
    if (!a.unlocked) return `<div class="track locked"><span class="cov"><img src="${p.thumb}" alt=""><span>${I.lock}</span></span><span class="grow"><span class="t">${esc(t.title)}</span><br><span class="unlock">${lockLabel(a)}</span><br><span class="xs dim">${esc(p.title)} · ${mmss(t.seconds)}</span></span></div>`;
    const heard = (S.audio[t.slug] || {}).done;
    return `<div class="track"><a href="#/audio/${t.slug}" class="cov" aria-label="Ouvir ${esc(t.title)}"><img src="${p.thumb}" alt=""><span>${I.play}</span></a>
      <a href="#/audio/${t.slug}" class="grow"><span class="t">${esc(t.title)}</span><br><span class="small muted">${esc(p.title)} · ${mmss(t.seconds)}${heard ? " · ✓ ouvido" : ""}</span><br>${t.demo ? '<span class="tag">Demonstração</span> ' : ""}<span class="xs dim">${tags}</span></a>
      <button class="fav" data-act="fav" data-v="${t.slug}" aria-pressed="${fav}" aria-label="${fav ? "Remover dos favoritos" : "Favoritar"}">${fav ? I.heartOn : I.heart}</button></div>`;
  }
  function viewAudios() {
    const filters = [["todos", "Todos"], ["favoritos", "♥ Favoritos"], ["frequencias", "Frequências"], ["sessoes", "Sessões"], ["manha", "Manhã"], ["noite", "Noite"]];
    const pass = (t) => AF === "todos" || (AF === "favoritos" && S.favs.includes(t.slug)) || (AF === "frequencias" && t.slug.startsWith("frequencia-"))
      || (AF === "sessoes" && !t.slug.startsWith("frequencia-")) || ((AF === "manha" || AF === "noite") && (t.periods.includes(AF) || t.periods.includes("qualquer")));
    const groups = [...C.products].sort((a, b) => (owns(b.slug) ? 1 : 0) - (owns(a.slug) ? 1 : 0)).map((p) => {
      const ts = productTracks(p.slug).filter(pass);
      if (!ts.length) return "";
      return `<h3 class="mt4" ${themeVars(p)}>${esc(p.title)}${owns(p.slug) ? "" : ' <span class="tag">não adquirido</span>'}</h3><div class="mt2">${ts.map(trackRow).join("")}</div>`;
    }).join("");
    return `<div class="fade"><div class="eyebrow">Biblioteca</div><h1 class="mt1">Áudios</h1><p class="muted">Sessões guiadas e frequências. Um novo áudio é liberado a cada dia.</p>
      <div class="scroll-x mt3">${filters.map(([k, l]) => `<button class="chip" data-act="af" data-v="${k}" aria-pressed="${AF === k}">${l}</button>`).join("")}</div>
      ${groups || `<p class="muted mt4 center">${AF === "favoritos" ? "Você ainda não favoritou nenhum áudio. Toque no ♥ para guardar os seus preferidos." : "Nenhum áudio neste filtro."}</p>`}</div>`;
  }

  function viewPlayer(slug) {
    const t = track(slug); if (!t) return viewNaoEncontrada();
    const a = access(t), p = product(t.product);
    if (!a.owned) { setTimeout(() => go(`#/loja/${t.product}`)); return ""; }
    if (!a.unlocked) return `<div class="fade center"><a href="#/audios" class="small dim">← Áudios</a><div class="cover-lg mt4" style="filter:grayscale(1) brightness(.5)"><img src="${p.cover}" alt=""></div>
      <h1 class="mt3">${esc(t.title)}</h1><p class="gold mt2">🔒 ${lockLabel(a)}</p><p class="muted mt2">Um novo áudio é liberado a cada dia. Enquanto isso, ouça os que já estão abertos.</p><a href="#/audios" class="btn btn-secondary btn-block mt3">Ver áudios liberados</a></div>`;
    if (P.slug !== slug) loadTrack(slug, false);
    const fav = S.favs.includes(slug), heard = (S.audio[slug] || {}).done;
    const peaks = (t.peaks || []).map((v) => `<i style="height:${Math.max(8, Math.round(v * 100))}%"></i>`).join("");
    const timer = P.sleepAt ? `${Math.max(1, Math.round((P.sleepAt - Date.now()) / 60000))} min` : "Timer";
    return `<div class="fade" ${themeVars(p)}><a href="#/audios" class="small dim">← Áudios</a>
      <div class="cover-lg mt3"><img src="${p.cover}" alt=""></div>
      <p class="center small gold mt3">${esc(p.title)}${t.demo ? ' · <span class="tag">Demonstração</span>' : ""}</p>
      <h1 class="center mt1">${esc(t.title)}</h1><p class="center muted mt1">${esc(t.description)}</p>
      <div class="wave" aria-hidden="true">${peaks}</div>
      <input type="range" data-seek min="0" max="${t.seconds}" step="1" value="0" aria-label="Posição no áudio" class="mt2">
      <div class="between small dim mt1"><span data-pos>00:00</span><span data-dur>${mmss(t.seconds)}</span></div>
      <div class="controls"><button class="cbtn" data-act="prev" aria-label="Anterior">${I.prev}</button><button class="cbtn" data-act="b15" aria-label="Voltar 15 segundos">${I.back}</button>
        <button class="play" data-act="pp" data-pp></button>
        <button class="cbtn" data-act="f15" aria-label="Avançar 15 segundos">${I.fwd}</button><button class="cbtn" data-act="next" aria-label="Próximo">${I.next}</button></div>
      <div class="grid2 mt3">
        <button class="btn btn-secondary" data-act="fav" data-v="${slug}" aria-pressed="${fav}">${fav ? I.heartOn + " Favorito" : I.heart + " Favoritar"}</button>
        <button class="btn btn-secondary" data-act="repeat" aria-pressed="${P.repeat}">${P.repeat ? "🔁 Repetindo" : "🔁 Repetir"}</button>
        <button class="btn btn-secondary" data-act="rate">${P.rate}×</button>
        <button class="btn btn-secondary" data-act="timer">⏱ ${timer}</button>
      </div>
      <p class="small dim center mt3">${heard ? "✓ Você já concluiu esta sessão." : "Conta como sessão concluída quando você ouve pelo menos 90%. Avançar a barra não conta."}</p>
      <p class="xs dim center mt1">Continua tocando com a tela bloqueada nos celulares que permitem.</p></div>`;
  }

  // diário
  let DQ = "";
  function viewDiario() {
    const q = DQ.trim().toLowerCase();
    const list = S.journal.filter((e) => !q || (e.text + " " + (e.prompt || "")).toLowerCase().includes(q)).sort((a, b) => b.date.localeCompare(a.date));
    return `<div class="fade"><div class="eyebrow">Diário da Prosperidade</div><h1 class="mt1">Meu diário</h1><p class="muted">Só você lê. Fica salvo neste aparelho.</p>
      <a href="#/diario/novo" class="btn btn-primary btn-block mt3">+ Novo registro</a>
      ${S.journal.length ? `<input id="dq" class="field mt3" type="search" placeholder="Buscar no diário" value="${esc(DQ)}" aria-label="Buscar no diário">` : ""}
      <div class="mt3">${list.map((e) => `<a href="#/diario/${e.id}" class="entry" style="display:block"><p class="xs dim">${dataLonga(e.date)}</p>${e.prompt ? `<p class="small gold mt1">${esc(e.prompt)}</p>` : ""}<p class="txt mt1">${esc(e.text.length > 220 ? e.text.slice(0, 220) + "…" : e.text)}</p></a>`).join("")
        || `<p class="center muted mt4">${q ? "Nada encontrado." : "Seu diário está em branco. A reflexão do ritual também é salva aqui."}</p>`}</div></div>`;
  }
  const PROMPTS = ["O que deu certo hoje?", "Pelo que sou grato agora?", "O que eu quero atrair esta semana?", "Que frase eu quero parar de repetir?", "Qual foi o menor passo que dei hoje?"];
  function viewDiarioEditar(id) {
    const e = id === "novo" ? { id: "", text: "", prompt: "" } : S.journal.find((x) => x.id === id);
    if (!e) return viewNaoEncontrada();
    return `<div class="fade"><a href="#/diario" class="small dim">← Diário</a><h1 class="mt2">${e.id ? "Editar registro" : "Novo registro"}</h1>
      ${e.id ? "" : `<p class="small dim mt2">Quer uma ideia para começar?</p><div class="chips mt1">${PROMPTS.map((p) => `<button class="chip" data-act="prompt" data-v="${esc(p)}">${esc(p)}</button>`).join("")}</div>`}
      <input id="jp" class="field mt3" placeholder="Pergunta ou título (opcional)" value="${esc(e.prompt || "")}" maxlength="140">
      <textarea id="jt" class="field mt2" style="min-height:220px" placeholder="Escreva livremente…">${esc(e.text)}</textarea>
      <button class="btn btn-primary btn-lg btn-block mt3" data-act="j-save" data-v="${e.id}">Salvar</button>
      ${e.id ? `<button class="btn btn-ghost btn-block mt1" data-act="j-del" data-v="${e.id}" style="color:var(--danger)">Excluir registro</button>` : ""}</div>`;
  }
  function saveJournal(id, text, prompt) {
    text = text.trim(); if (!text) { toast("Escreva alguma coisa antes de salvar."); return false; }
    if (id) { const e = S.journal.find((x) => x.id === id); e.text = text; e.prompt = prompt; e.edited = new Date().toISOString(); }
    else S.journal.push({ id: Math.random().toString(36).slice(2, 10), date: new Date().toISOString(), text, prompt });
    save();
    award(`journal:${today()}`, C.points.journal, "registro no diário");
    return true;
  }

  // loja
  function viewLoja() {
    return `<div class="fade"><div class="eyebrow">Loja</div><h1 class="mt1">Complementos</h1><p class="muted">Opcionais. O Último Desejo é completo por si só.</p>
      ${acelereBlock()}
      ${C.products.map((p) => `<a href="#/loja/${p.slug}" class="prod mt3" style="display:block" ${themeVars(p)}><img src="${p.thumb}" alt=""><div class="in"><h3>${esc(p.title)}</h3><p class="small muted mt1">${esc(p.subtitle)}</p>
        <p class="mt2" style="color:var(--a);font-weight:600">${owns(p.slug) ? "✓ Você já tem · Acessar →" : `${brl(p.priceCents)} · Conhecer →`}</p></div></a>`).join("")}</div>`;
  }
  function viewProduto(slug) {
    const p = product(slug); if (!p) return viewNaoEncontrada();
    const mine = owns(slug), link = (CFG.checkout || {})[slug];
    return `<div class="fade" ${themeVars(p)}><a href="#/loja" class="small dim">← Loja</a>
      <div class="prod mt2"><img src="${p.cover}" alt=""><div class="in"><h1>${esc(p.title)}</h1><p class="muted mt1">${esc(p.subtitle)}</p>
        <p class="mt2">${esc(p.description)}</p><ul class="check">${p.contents.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
        <p class="small dim mt3">${esc(p.conditions)}</p>
        ${mine ? `<p class="alert alert-ok mt3 center">✓ Você já tem este conteúdo</p><a href="#/jornada" class="btn btn-primary btn-block mt2">Abrir jornada</a>`
          : `<p class="price mt3">${brl(p.priceCents)}</p>
            ${link ? `<a href="${esc(link)}" target="_blank" rel="noopener" class="btn btn-primary btn-lg btn-block mt2">Comprar agora</a>` : `<button class="btn btn-primary btn-lg btn-block mt2" disabled>Compra em breve</button>`}
            <form id="f-code" class="card mt3" data-slug="${slug}"><b>Já comprou?</b><p class="small muted mt1">Digite o código de liberação que você recebeu depois da compra.</p>
              <input id="code" class="field mt2" autocomplete="off" autocapitalize="characters" placeholder="Código de liberação"><p id="code-err" class="alert alert-err mt2" hidden></p>
              <button class="btn btn-secondary btn-block mt2" type="submit">Liberar</button></form>`}
      </div></div></div>`;
  }
  function unlockByCode(code, onlySlug) {
    const c = String(code || "").trim().toUpperCase();
    const entry = Object.entries(CFG.codigos || {}).find(([slug, v]) => v && v.toUpperCase() === c && (!onlySlug || slug === onlySlug));
    if (!entry) return null;
    const slug = entry[0];
    if (!S.owned[slug]) { S.owned[slug] = today(); save(); }
    return product(slug);
  }

  // perfil
  function viewPerfil() {
    const u = S.user, t = today(), ws = weekStart(t);
    const inWeek = (d) => d >= ws && d <= t;
    const sess = S.sessions.filter((s) => inWeek(s.date));
    const mins = Math.round(sess.reduce((a, s) => a + s.seconds, 0) / 60);
    const missions = Object.entries(S.done).filter(([d, ks]) => inWeek(d) && ks.includes("mission")).length;
    const diary = S.journal.filter((e) => inWeek(e.date.slice(0, 10))).length;
    const days = Object.entries(S.done).filter(([d, ks]) => inWeek(d) && ks.length).length;
    const sup = CFG.suporte || {};
    const sel = (id, list, val) => `<select id="${id}" class="field mt1">${list.map(([v, l]) => `<option value="${v}" ${String(val) === String(v) ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>`;
    return `<div class="fade"><div class="eyebrow">Perfil</div><h1 class="mt1">${esc(u.name || "Você")}</h1><p class="muted small">${esc(u.email)}</p>
      <h2 class="mt4">Sua semana</h2>
      <div class="grid2 mt2">${[["Dias presentes", days], ["Sessões", sess.length], ["Minutos ouvidos", mins], ["Missões", missions], ["Registros no diário", diary], ["Pontos no total", totalPoints()]]
        .map(([l, v]) => `<div class="card" style="margin:0"><p class="small dim">${l}</p><p class="serif" style="font-size:1.8rem;color:var(--gold)">${v}</p></div>`).join("")}</div>
      <h2 class="mt4">Conquistas</h2>
      <div class="mt2">${C.achievements.map((a) => { const on = S.ach.includes(a.slug); return `<div class="day ${on ? "done" : ""}"><span class="num">${on ? "🏅" : "·"}</span><span class="grow"><b>${esc(a.title)}</b><br><span class="small dim">${esc(a.description)}</span></span></div>`; }).join("")}</div>
      <h2 class="mt4">Preferências</h2>
      <div class="card mt2"><label class="lbl" for="pn">Como prefere ser chamado</label><input id="pn" class="field" maxlength="60" value="${esc(u.name || "")}">
        <label class="lbl mt2" for="po">O que quer atrair</label>${sel("po", C.objectives.map((o) => [o.id, o.label]), u.objective)}
        <label class="lbl mt2" for="pm">Tempo por dia</label>${sel("pm", [[5, "5 minutos"], [10, "10 minutos"], [15, "15 minutos"]], u.minutes)}
        <label class="lbl mt2" for="pp">Melhor momento</label>${sel("pp", C.periods.map((p) => [p.id, p.label]), u.period)}
        <button class="btn btn-primary btn-block mt3" data-act="prefs">Salvar preferências</button></div>
      <h2 class="mt4">Seu progresso</h2>
      <div class="card mt2"><p class="small muted">Seu progresso fica salvo neste aparelho. Para levar para outro celular, salve uma cópia e restaure lá.</p>
        <button class="btn btn-secondary btn-block mt2" data-act="export">Salvar uma cópia do meu progresso</button>
        <label class="btn btn-secondary btn-block mt2" for="imp">Restaurar uma cópia</label><input id="imp" type="file" accept="application/json,.json" hidden></div>
      ${comunidadeCard()}
      <a href="#/loja" class="btn btn-secondary btn-block mt3">Loja de complementos</a>
      ${sup.whatsapp || sup.email ? `<div class="card mt3"><b>Precisa de ajuda?</b><p class="small muted mt1">Fale com o suporte${sup.whatsapp ? ` pelo <a class="link" href="https://wa.me/${esc(sup.whatsapp)}" target="_blank" rel="noopener">WhatsApp</a>` : ""}${sup.email ? ` ou pelo e-mail <a class="link" href="mailto:${esc(sup.email)}">${esc(sup.email)}</a>` : ""}.</p></div>` : ""}
      ${installHint()}
      <button class="btn btn-ghost btn-block mt4" data-act="logout" style="color:var(--danger)">Sair e apagar os dados deste aparelho</button></div>`;
  }

  const viewNaoEncontrada = () => `<div class="fade center mt4"><h1>Página não encontrada</h1><p class="muted mt2">Esse conteúdo não existe ou não está disponível para você.</p><a href="#/inicio" class="btn btn-primary mt3">Voltar ao início</a></div>`;

  // ───────── navegação ─────────
  const TABS = [["inicio", "Início", I.home], ["jornada", "Jornada", I.map], ["audios", "Áudios", I.head], ["diario", "Diário", I.book], ["perfil", "Perfil", I.user]];
  const WA_ICO = `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2l-.5-.3Z"/></svg>`;
  function renderNav(active) {
    const tab = ([k, l, ic]) => `<a href="#/${k}" ${active === k ? 'aria-current="page"' : ""}>${ic}<span>${l}</span></a>`;
    const grupo = CFG.comunidade ? `<a href="${esc(CFG.comunidade)}" target="_blank" rel="noopener" class="nav-wa">${WA_ICO}<span>Grupo</span></a>` : "";
    nav.classList.toggle("six", !!grupo);
    nav.innerHTML = `<div class="in">${TABS.slice(0, 2).map(tab).join("")}${grupo}${TABS.slice(2).map(tab).join("")}</div>`;
  }

  let lastRoute = "";
  function render() {
    const parts = (location.hash.replace(/^#\/?/, "") || "inicio").split("/").map(decodeURIComponent);
    const [r, a, b] = parts;

    // liberar complemento por link: #/liberar/CODIGO
    if (r === "liberar") {
      if (!S.user) { S.pendingCode = a; save(); go("#/entrar"); return; }
      const p = unlockByCode(a);
      toast(p ? `${p.title} liberado ✨` : "Código inválido.");
      go(p ? "#/jornada" : "#/loja"); return;
    }
    if (!S.user && !isStandalone() && !S.installSkip && !S.pendingCode && r !== "instalar") { go("#/instalar"); return; }
    if (r === "instalar" && (S.user || isStandalone())) { go("#/entrar"); return; }
    if (!S.user && r !== "entrar" && r !== "instalar") { go("#/entrar"); return; }
    if (S.user && !S.user.onboarded && r !== "quiz") { go("#/quiz"); return; }
    if (S.user && S.user.onboarded && (r === "entrar" || (r === "quiz" && Q.step !== 5))) { go("#/inicio"); return; }

    const route = parts.join("/");
    if (route !== lastRoute) RS = null;
    const full = r === "entrar" || r === "instalar" || r === "quiz" || r === "ritual";
    document.body.classList.toggle("full", full);

    let html = "";
    if (r === "entrar") html = viewEntrar();
    else if (r === "instalar") html = viewInstalar();
    else if (r === "quiz") html = viewQuiz();
    else if (r === "inicio") html = viewInicio();
    else if (r === "ritual") html = viewRitual();
    else if (r === "jornada") html = a ? viewJornadaDetalhe(a, b) : viewJornada();
    else if (r === "audios") html = viewAudios();
    else if (r === "audio") html = viewPlayer(a);
    else if (r === "diario") html = a ? viewDiarioEditar(a) : viewDiario();
    else if (r === "loja") html = a ? viewProduto(a) : viewLoja();
    else if (r === "perfil") html = viewPerfil();
    else html = viewNaoEncontrada();

    main.innerHTML = html;
    renderNav(["inicio", "jornada", "audios", "diario", "perfil"].includes(r) ? r : r === "audio" ? "audios" : r === "loja" ? "perfil" : "");
    if (route !== lastRoute) { window.scrollTo(0, 0); lastRoute = route; }
    document.title = ({ entrar: "Entrar", instalar: "Instalar", quiz: "Boas-vindas", inicio: "Início", ritual: "Ritual", jornada: "Jornada", audios: "Áudios", audio: "Player", diario: "Diário", loja: "Loja", perfil: "Perfil" }[r] || "O Último Desejo") + " · O Último Desejo";
    mini.dataset.slug = ""; mini.innerHTML = "";
    sync();
    const focus = $("#nome") || $("#email");
    if (focus && !("ontouchstart" in window)) focus.focus();
  }

  // ───────── ações ─────────
  const RATES = [0.75, 1, 1.25, 1.5];
  const TIMERS = [null, 5, 10, 15, 30];
  main.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]"); if (!b) return;
    const v = b.dataset.v, act = b.dataset.act;
    const next = () => setTimeout(() => { Q.step++; render(); }, 240);
    switch (act) {
      case "q-back": Q.step = Math.max(0, Q.step - 1); render(); break;
      case "q-mood": Q.mood = v; b.setAttribute("aria-pressed", "true"); next(); break;
      case "q-obj": Q.objective = v; b.setAttribute("aria-pressed", "true"); next(); break;
      case "q-min": Q.minutes = Number(v); b.setAttribute("aria-pressed", "true"); next(); break;
      case "q-per": b.setAttribute("aria-pressed", "true"); finishQuiz(v); Q.step = 5; render(); break;
      case "q-skip": finishQuiz(null); Q.step = 0; go("#/inicio"); break;
      case "install":
        if (deferredInstall) {
          const ev = deferredInstall; deferredInstall = null; ev.prompt();
          ev.userChoice.then((c) => { if (c && c.outcome === "accepted") { installed = true; } render(); }).catch(() => render());
        }
        break;
      case "install-skip": S.installSkip = true; save(); go("#/entrar"); break;

      case "r-msg": markDone("msg"); RS = "checkin"; render(); break;
      case "r-mood": S.checkins[today()] = v; save(); award(`checkin:${today()}`, C.points.checkin, "check-in"); delete S.swap[today()]; save(); RS = "audio"; setTimeout(render, 200); break;
      case "r-next": RS = v; render(); break;
      case "r-play": loadTrack(v, true); render(); break;
      case "r-swap": {
        const others = unlockedTracks().filter((t) => t.slug !== v);
        if (!others.length) { toast("Ainda não há outro áudio liberado."); break; }
        const n = pickTrack(others, null, S.checkins[today()] || null);
        S.swap[today()] = n.slug; save(); render(); break;
      }
      case "r-mission": markDone("mission"); award(`mission:${today()}`, C.points.mission, "missão"); RS = "reflection"; render(); break;
      case "r-refl": case "r-refl-skip": {
        const txt = ($("#refl") || {}).value || "";
        if (act === "r-refl" && txt.trim()) saveJournal("", txt, ritual().content.reflection);
        markDone("reflection"); award(`reflection:${today()}`, C.points.reflection, "reflexão");
        maybeFinishRitual();
        RS = "fim"; render(); break;
      }

      case "j-done": { const j = C.journeys.find((x) => x.slug === b.dataset.j); completeJourneyDay(j, Number(b.dataset.n)); markDone(`journey:${j.slug}`); award(`jday:${j.slug}:${b.dataset.n}`, C.points.mission, "dia da jornada"); render(); break; }

      case "af": AF = v; render(); break;
      case "fav": { const i = S.favs.indexOf(v); if (i >= 0) S.favs.splice(i, 1); else S.favs.push(v); save(); toast(i >= 0 ? "Removido dos favoritos" : "Salvo nos favoritos ♥"); render(); break; }
      case "pp": if (!P.slug) break; audio.paused ? audio.play() : audio.pause(); break;
      case "b15": audio.currentTime = Math.max(0, audio.currentTime - 15); P.lastT = audio.currentTime; break;
      case "f15": audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 15); P.lastT = audio.currentTime; break;
      case "prev": step(-1); break;
      case "next": step(1); break;
      case "repeat": P.repeat = !P.repeat; render(); break;
      case "rate": P.rate = RATES[(RATES.indexOf(P.rate) + 1) % RATES.length]; audio.playbackRate = P.rate; render(); break;
      case "timer": {
        P.timerIdx = (P.timerIdx + 1) % TIMERS.length; const nx = TIMERS[P.timerIdx];
        P.sleepAt = nx ? Date.now() + nx * 60000 : null; toast(nx ? `O áudio para em ${nx} minutos` : "Timer desligado"); render(); break;
      }

      case "prompt": $("#jp").value = v; $("#jt").focus(); break;
      case "j-save": if (saveJournal(v, $("#jt").value, $("#jp").value.trim())) { toast("Registro salvo"); go("#/diario"); } break;
      case "j-del": if (confirm("Excluir este registro? Não dá para desfazer.")) { S.journal = S.journal.filter((x) => x.id !== v); save(); toast("Registro excluído"); go("#/diario"); } break;

      case "prefs": {
        const u = S.user; u.name = $("#pn").value.trim() || u.name; u.objective = $("#po").value; u.minutes = Number($("#pm").value); u.period = $("#pp").value;
        save(); toast("Preferências salvas"); render(); break;
      }
      case "export": {
        const blob = new Blob([JSON.stringify(S, null, 2)], { type: "application/json" });
        const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `ultimo-desejo-progresso-${today()}.json`; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000); break;
      }
      case "logout":
        if (confirm("Isso apaga seu progresso, diário e pontos deste aparelho. Se quiser guardar, salve uma cópia antes. Continuar?")) {
          audio.pause(); localStorage.removeItem(KEY); S = blank(); P.slug = null; Q.step = 0; Q.name = ""; go("#/entrar");
        }
        break;
    }
  });

  main.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    if (f.id === "f-entrar") {
      const email = $("#email").value.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { const er = $("#err"); er.textContent = "Digite um e-mail válido."; er.hidden = false; return; }
      S.user = { email, name: "", objective: null, minutes: 10, period: "manha", onboarded: false, createdAt: new Date().toISOString() };
      S.owned[MAIN] = S.owned[MAIN] || today();
      if (S.pendingCode) { unlockByCode(S.pendingCode); S.pendingCode = null; }
      save(); Q.step = 0; go("#/quiz");
    }
    if (f.id === "f-nome") {
      const n = $("#nome").value.trim();
      if (!n) { $("#nome").focus(); toast("Digite seu nome para continuar."); return; }
      Q.name = n; S.user.name = n; save(); Q.step = 1; render();
    }
    if (f.id === "f-code") {
      const p = unlockByCode($("#code").value, f.dataset.slug);
      if (!p) { const er = $("#code-err"); er.textContent = "Código não encontrado. Confira e tente de novo."; er.hidden = false; return; }
      toast(`${p.title} liberado ✨`); go(`#/loja/${p.slug}`);
    }
  });

  main.addEventListener("input", (e) => {
    if (e.target.matches("[data-seek]")) { audio.currentTime = Number(e.target.value); P.lastT = audio.currentTime; }
    if (e.target.id === "dq") { DQ = e.target.value; const pos = e.target.selectionStart; render(); const el = $("#dq"); el.focus(); el.setSelectionRange(pos, pos); }
  });
  main.addEventListener("change", (e) => {
    if (e.target.id !== "imp" || !e.target.files[0]) return;
    e.target.files[0].text().then((txt) => {
      const data = JSON.parse(txt);
      if (!data || data.v !== 1 || !data.user) throw new Error("arquivo inválido");
      S = Object.assign(blank(), data); save(); toast("Progresso restaurado ✓"); go("#/inicio");
    }).catch(() => toast("Esse arquivo não é uma cópia válida do app."));
  });

  // ───────── instalação e offline ─────────
  let deferredInstall = null;
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferredInstall = e; if (/^#\/?(instalar|inicio|perfil)/.test(location.hash)) render(); });
  window.addEventListener("appinstalled", () => { installed = true; deferredInstall = null; if (location.hash.startsWith("#/instalar")) render(); });
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") savePos(); });
  // virou o dia com o app aberto: redesenha
  let day = today();
  setInterval(() => { if (today() !== day) { day = today(); RS = null; render(); } }, 60000);

  load();
  if (S.user && !S.user.onboarded) Q.name = S.user.name || "";
  window.addEventListener("hashchange", render);
  render();
})();
