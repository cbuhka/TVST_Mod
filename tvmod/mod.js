(() => {
  "use strict";
  if (window.__tvMod) return;
  const VER = "1.0";
  const on = { cash: false, lic: false, tired: false, crew: false };

  // ---- доступ к состоянию игры ----
  function ctx() {
    const root = document.getElementById("root");
    const key = root && Object.keys(root).find((k) => k.startsWith("__reactContainer$"));
    if (!key) return null;
    const stack = [root[key].stateNode.current];
    for (let i = 0; stack.length && i < 20000; i++) {
      const f = stack.pop();
      const v = f.memoizedProps && f.memoizedProps.value;
      if (v && v.actions && typeof v.actions.applyScheduleEdit === "function") return v;
      if (f.sibling) stack.push(f.sibling);
      if (f.child) stack.push(f.child);
    }
    return null;
  }
  const blocked = (g) => !!(g && (g.online || g.async));
  // Партия с читами честно помечается как «вне рейтинга».
  const mark = (g) => {
    const lost = (g.ranked && g.ranked.lost) || [];
    return lost.includes("contentEdits") ? g : { ...g, ranked: { ...(g.ranked || {}), lost: [...lost, "contentEdits"] } };
  };
  function edit(fn) {
    const c = ctx();
    if (!c || !c.game || c.view !== "game") { say("Сначала загрузите или создайте станцию."); return null; }
    if (blocked(c.game)) { say("В сетевой игре мод отключён."); return null; }
    let out = null;
    c.actions.applyScheduleEdit((g) => {
      if (!g || blocked(g)) return g;
      const n = fn(g);
      out = n && n !== g ? mark(n) : g;
      return out;
    });
    return out;
  }
  const fmt = (n) => Math.round(Number(n) || 0).toLocaleString("ru-RU");

  // ---- действия ----
  const money = (x) => { const g = edit((s) => ({ ...s, budget: (Number(s.budget) || 0) + x })); if (g) say("Бюджет: " + fmt(g.budget)); };
  const rep = (v) => { const g = edit((s) => ({ ...s, reputation: Math.min(100, v === 100 ? 100 : (s.reputation || 0) + v) })); if (g) say("Репутация: " + fmt(g.reputation)); };
  const loyal = () => { if (edit((s) => ({ ...s, loyalty: Object.fromEntries(Object.keys(s.loyalty || {}).map((k) => [k, 100])) }))) say("Лояльность всех зрителей: 100"); };
  const spons = () => { if (edit((s) => ({ ...s, sponsorReputation: 100 }))) say("Репутация у спонсоров: 100"); };

  function licenses(s, min, to) {
    let ch = false; const l = { ...(s.licenses || {}) };
    for (const k in l) if (Number.isFinite(l[k]) && l[k] < min) { l[k] = to; ch = true; }
    return ch ? { ...s, licenses: l } : s;
  }
  function fresh(s) {
    let ch = false; const cs = { ...(s.contentState || {}) };
    for (const k in cs) {
      const c = cs[k]; if (!c) continue;
      const ep = Array.isArray(c.episodeFatigue) && c.episodeFatigue.some((x) => x > 0);
      if (c.fatigue > 0 || ep) {
        cs[k] = { ...c, ...(c.fatigue > 0 ? { fatigue: 0 } : {}), ...(ep ? { episodeFatigue: c.episodeFatigue.map(() => 0) } : {}) };
        ch = true;
      }
    }
    return ch ? { ...s, contentState: cs } : s;
  }
  function crew(s) {
    let n = s; const day = s.day || 0;
    if (s.crew && s.crew.morale < 100) n = { ...n, crew: { ...s.crew, morale: 100 } };
    const r = s.staffRoster, sp = r && r.specialists;
    if (Array.isArray(sp) && sp.some((x) => x.morale < 100 || x.contractEnd < day + 10))
      n = { ...n, staffRoster: { ...r, specialists: sp.map((x) => ({ ...x, morale: 100, contractEnd: x.contractEnd < day + 10 ? day + 60 : x.contractEnd })) } };
    return n;
  }
  const btnLic = () => { if (edit((s) => licenses(s, 99, 99))) say("Все лицензии: не меньше 99 дней"); };
  const btnFresh = () => { if (edit(fresh)) say("Все передачи снова свежие"); };
  const btnCrew = () => { if (edit(crew)) say("Команда довольна: 100"); };

  function apply(s) {
    if (on.cash && s.budget < 1e6) s = { ...s, budget: 1e6 };
    if (on.lic) s = licenses(s, 30, 99);
    if (on.tired) s = fresh(s);
    if (on.crew) s = crew(s);
    return s;
  }

  // ---- панель ----
  const host = document.createElement("div");
  host.style.cssText = "position:fixed;inset:0;z-index:2147483647;pointer-events:none;display:none";
  const sh = host.attachShadow({ mode: "open" });
  sh.innerHTML = `<style>
    .w{pointer-events:auto;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:520px;max-height:94vh;overflow:auto;background:#141b27;color:#ebf2ff;border:2px solid #4a5a75;border-radius:8px;font:15px/1.35 "Segoe UI",system-ui,sans-serif;box-shadow:0 12px 50px #000b}
    .h{display:flex;justify-content:space-between;align-items:center;padding:8px 14px;background:#26334a;font-weight:600}
    .b{padding:12px 14px;display:flex;flex-direction:column;gap:7px}.r{display:flex;gap:6px}.t{margin-top:4px;color:#a9bad6}
    button{flex:1;background:#334766;color:#ebf2ff;border:0;border-radius:4px;padding:8px;font:inherit;cursor:pointer}button:hover{background:#456189}
    button.g{text-align:left;flex:none}button.on{background:#218055}button.on:hover{background:#299a67}
    .x{flex:none;background:none;padding:0 6px;font-size:18px}
    input{flex:1;min-width:0;background:#080d14;color:#fff;border:1px solid #334766;border-radius:4px;padding:7px;font:inherit}
    #s{min-height:20px;color:#ffd88a}</style>
    <div class="w"><div class="h"><span>TVST Mod ${VER}  (F1)</span><button class="x" id="x" title="Закрыть">✕</button></div><div class="b" id="b"></div></div>`;
  const body = sh.getElementById("b");
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const row = (title, items) => { if (title) body.append(el("div", "t", title)); const r = el("div", "r"); for (const [t, f] of items) { const b = el("button", "", t); b.onclick = f; r.append(b); } body.append(r); return r; };
  const toggle = (key, text) => {
    const b = el("button", "g"); const draw = () => { b.className = "g" + (on[key] ? " on" : ""); b.textContent = (on[key] ? "ВКЛ — " : "ВЫКЛ — ") + text; };
    b.onclick = () => { on[key] = !on[key]; draw(); tick(); }; draw(); body.append(b);
  };
  const info = el("div"); body.append(info);
  row("Деньги", [["+100 тыс.", () => money(1e5)], ["+1 млн", () => money(1e6)], ["+10 млн", () => money(1e7)]]);
  const r = el("div", "r"), inp = el("input"); inp.placeholder = "своя сумма";
  const custom = () => { const t = inp.value.replace(/\s/g, "").replace(",", "."); const n = Number(t); if (!t || !Number.isFinite(n) || Math.abs(n) > 1e12) return say("Введите число, например 250000 (можно с минусом)."); money(n); };
  inp.onkeydown = (e) => { if (e.key === "Enter") custom(); };
  const ab = el("button", "", "Добавить"); ab.onclick = custom; r.append(inp, ab); body.append(r);
  toggle("cash", "Бюджет не падает ниже 1 млн");
  row("Известность", [["Репутация +10", () => rep(10)], ["Репутация 100", () => rep(100)]]);
  row("", [["Зрители: лояльность 100", loyal], ["Спонсоры: 100", spons]]);
  row("Эфир", [["Продлить лицензии", btnLic], ["Освежить передачи", btnFresh]]);
  toggle("lic", "Лицензии не кончаются");
  toggle("tired", "Передачи не надоедают от повторов");
  row("Команда", [["Поднять настроение", btnCrew]]);
  toggle("crew", "Команда всегда довольна и не уходит");
  const status = el("div"); status.id = "s"; status.textContent = "Готов."; body.append(status);
  function say(t) { status.textContent = t; }
  function refresh() {
    const c = ctx(), g = c && c.view === "game" && c.game;
    info.textContent = g ? `Бюджет: ${fmt(g.budget)}   День: ${g.day}   Место: ${g.rank}   Репутация: ${fmt(g.reputation)}` : "Станция не загружена";
  }
  function show(v) { host.style.display = v ? "block" : "none"; if (v) refresh(); }
  sh.getElementById("x").onclick = () => show(false);
  // Клавиши, набранные в панели, до игры не доходят.
  for (const t of ["keydown", "keyup", "keypress"]) host.addEventListener(t, (e) => e.stopPropagation());
  window.addEventListener("keydown", (e) => {
    if (e.key !== "F1") return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (!e.repeat) show(host.style.display === "none");
  }, true);
  document.body.append(host);

  function tick() {
    try {
      if (on.cash || on.lic || on.tired || on.crew) {
        const c = ctx();
        if (c && c.view === "game" && c.game && !blocked(c.game) && apply(c.game) !== c.game) edit(apply);
      }
      if (host.style.display !== "none") refresh();
    } catch (e) { console.error("[TvMod]", e); }
  }
  setInterval(tick, 400);
  window.__tvMod = { VER, ctx, on, tick, show, sh };
  console.log("[TvMod] v" + VER + " loaded");
})();
