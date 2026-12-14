/* =========================================================
 * app.js — Logo 提示詞 JSON 編輯器主程式（純 JavaScript，無相依套件）
 * ========================================================= */
(function () {
  'use strict';

  const { SECTIONS, PALETTE, BLANK, SAMPLE, toEn, toZh, OPT_ICONS, PICKERS } = window.LOGO_SCHEMA;
  const iconOf = (...vals) => { for (const v of vals) if (v != null && OPT_ICONS[v]) return OPT_ICONS[v]; return ''; };
  const LS_DATA = 'logoJsonEditor.data.v1';
  const LS_SET = 'logoJsonEditor.settings.v1';

  /* ---------- 狀態 ---------- */
  const state = { data: null, fileName: 'sample.json', section: 'meta', dirty: false };
  const settings = Object.assign(
    { sound: true, device: 'auto', orient: 'auto', lang: 'zh', font: 'normal', theme: 'system' },
    readLS(LS_SET) || {}
  );

  /* ---------- 小工具 ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clone = o => JSON.parse(JSON.stringify(o));
  function readLS(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function writeLS(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 空間不足或私密模式 */ } }

  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    if (props) for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'value') el.value = v;
      else if (k === 'checked') el.checked = !!v;
      else if (k === 'dataset') Object.assign(el.dataset, v);
      else if (k === 'style' && typeof v === 'object') for (const [sk, sv] of Object.entries(v)) { if (sk.startsWith('--')) el.style.setProperty(sk, sv); else el.style[sk] = sv; }
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat(Infinity)) {
      if (c == null || c === false) continue;
      el.append(c instanceof Node ? c : document.createTextNode(String(c)));
    }
    return el;
  }

  function getP(o, p) { return p.split('.').reduce((a, k) => (a == null ? undefined : a[k]), o); }
  function setP(o, p, v) {
    const ks = p.split('.'); let c = o;
    for (let i = 0; i < ks.length - 1; i++) {
      if (c[ks[i]] == null || typeof c[ks[i]] !== 'object') c[ks[i]] = {};
      c = c[ks[i]];
    }
    c[ks[ks.length - 1]] = v;
  }
  /* 把缺少的欄位從範本補上，保留使用者原有的其他欄位 */
  function fillMissing(target, tpl) {
    for (const [k, v] of Object.entries(tpl)) {
      if (!(k in target)) target[k] = clone(v);
      else if (v && typeof v === 'object' && !Array.isArray(v) && target[k] && typeof target[k] === 'object' && !Array.isArray(target[k])) fillMissing(target[k], v);
    }
    return target;
  }

  const L = () => window.I18N[settings.lang] || window.I18N.zh;
  function t(key) { return key.split('.').reduce((a, k) => (a == null ? undefined : a[k]), L()) ?? key; }
  const lab = o => (settings.lang === 'en' ? o.en : o.zh);
  const isEmpty = v => v == null || v === '' || (Array.isArray(v) && v.length === 0);

  /* 選項正規化 */
  function normOpt(o) {
    if (typeof o === 'string') return { value: o, label: o, icon: iconOf(o) };
    if (Array.isArray(o)) {
      const value = settings.lang === 'en' ? (o[1] ?? o[0]) : o[0];
      const other = settings.lang === 'en' ? o[0] : (o[1] ?? '');
      return { value, label: value, sub: other !== value ? other : '', alts: o, icon: iconOf(...o) };
    }
    return { value: o.v, label: o.v, sub: settings.lang === 'en' && o.en !== o.v ? o.en : o.zh, alts: [o.v, o.zh, o.en], icon: iconOf(o.v, o.zh, o.en) };
  }
  const optMatches = (o, val) => o.value === val || (o.alts && o.alts.includes(val));

  /* ---------- 音效（Web Audio） ---------- */
  let actx = null;
  function sfx(type) {
    if (!settings.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      const seq = { click: [[720, .035]], tick: [[980, .025]], toggle: [[520, .05], [780, .05]], ok: [[660, .07], [990, .11]], err: [[240, .1], [180, .16]], pop: [[880, .03]] }[type] || [[600, .04]];
      let tt = actx.currentTime;
      for (const [f, d] of seq) {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = type === 'err' ? 'triangle' : 'sine';
        o.frequency.setValueAtTime(f, tt);
        g.gain.setValueAtTime(0.0001, tt);
        g.gain.exponentialRampToValueAtTime(0.12, tt + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, tt + d);
        o.connect(g).connect(actx.destination);
        o.start(tt); o.stop(tt + d + 0.02);
        tt += d * 0.9;
      }
    } catch (e) { /* 不支援時略過 */ }
  }

  /* ---------- 通知 / 確認 ---------- */
  function toast(msg, kind) {
    const el = h('div', { class: 'toast ' + (kind || '') }, msg);
    $('#toasts').append(el);
    if (kind === 'err') sfx('err'); else if (kind === 'ok') sfx('ok');
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, kind === 'err' ? 4200 : 2400);
  }
  function confirmBox(msg) {
    const dlg = $('#confirmDlg');
    if (typeof dlg.showModal !== 'function') return Promise.resolve(window.confirm(msg));
    $('#confirmMsg').textContent = msg;
    return new Promise(res => {
      dlg.addEventListener('close', () => res(dlg.returnValue === 'ok'), { once: true });
      dlg.returnValue = '';
      dlg.showModal();
    });
  }

  /* =========================================================
   * 資料載入 / 儲存
   * ========================================================= */
  function loadData(obj, name, quiet) {
    const looksRight = obj && typeof obj === 'object' && !Array.isArray(obj) && ('brand_strategy' in obj || 'meta' in obj);
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) { toast(t('invalidJson'), 'err'); return false; }
    state.data = fillMissing(obj, BLANK);
    state.fileName = name || state.fileName;
    state.dirty = false;
    persist();
    renderAll();
    if (!looksRight) toast(t('warnSchema'), 'err');
    else if (!quiet) toast(t('loaded') + '：' + state.fileName, 'ok');
    return true;
  }

  let saveTimer = null;
  function persist() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => writeLS(LS_DATA, { data: state.data, fileName: state.fileName, dirty: state.dirty, section: state.section }), 250);
    updateSaveState();
  }
  function updateSaveState() {
    $('#fileName').textContent = state.fileName;
    const el = $('#saveState');
    el.className = 'save-state ' + (state.dirty ? 'dirty' : 'clean');
    el.textContent = state.dirty ? '● ' + t('unsaved') : '✓ ' + t('allSaved');
  }

  function onChange(path, value) {
    const wasStudent = isStudent();
    setP(state.data, path, value);
    state.dirty = true;
    persist();
    schedulePreview();
    updateProgress();
    if (path === 'meta.mode' && wasStudent !== isStudent()) { renderNav(); renderSection(); }
  }

  function downloadJSON() {
    const json = JSON.stringify(state.data, null, 2) + '\n';
    let name = state.fileName || 'logo.json';
    if (!/\.json$/i.test(name)) name += '.json';
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = h('a', { href: url, download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    state.dirty = false; persist();
    toast(t('saved') + '：' + name, 'ok');
  }

  function readFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      let obj;
      try { obj = JSON.parse(String(reader.result).replace(/^﻿/, '')); }
      catch (e) { toast(t('invalidJson') + '：' + e.message, 'err'); return; }
      if (state.dirty && !(await confirmBox(t('confirmReplace')))) return;
      loadData(obj, file.name);
    };
    reader.onerror = () => toast(t('invalidJson'), 'err');
    reader.readAsText(file, 'utf-8');
  }

  /* =========================================================
   * 下拉選單浮層（單選 / 多選）
   * ========================================================= */
  const pop = { el: null, anchor: null, btn: null, items: [], active: -1, onPick: null, multi: false, isSel: null };
  function openPop(anchor, btn, items, opts) {
    closePop();
    Object.assign(pop, { el: $('#pop'), anchor, btn, items, onPick: opts.onPick, multi: !!opts.multi, isSel: opts.isSel || (() => false), active: -1, filter: '' });
    btn && btn.setAttribute('aria-expanded', 'true');
    renderPop();
    pop.el.hidden = false;
    placePop();
    sfx('pop');
  }
  function renderPop() {
    const q = (pop.filter || '').trim().toLowerCase();
    const list = q ? pop.items.filter(o => (o.label + ' ' + (o.sub || '')).toLowerCase().includes(q)) : pop.items;
    pop.visible = list;
    pop.el.replaceChildren();
    if (!list.length) { pop.el.append(h('div', { class: 'empty' }, t('noOpts'))); return; }
    list.forEach((o, i) => {
      const sel = pop.isSel(o);
      pop.el.append(h('button', {
        type: 'button', role: 'option', class: 'opt' + (sel ? ' sel' : '') + (i === pop.active ? ' active' : ''), 'aria-selected': sel ? 'true' : 'false',
        onmousedown: e => e.preventDefault(),
        onclick: () => pickPop(o)
      },
      pop.multi ? h('span', { class: 'chk' }, sel ? '✓' : '') : null,
      o.swatch ? h('span', { class: 'sw', style: { background: o.swatch } }) : null,
      o.icon ? h('span', { class: 'o-ico', 'aria-hidden': 'true' }, o.icon) : null,
      h('span', null, o.label),
      o.sub ? h('span', { class: 'sub' }, o.sub) : null));
    });
  }
  function pickPop(o) {
    pop.onPick(o);
    sfx('tick');
    if (pop.multi) renderPop(); else closePop();
  }
  function placePop() {
    if (!pop.anchor || pop.el.hidden) return;
    const r = pop.anchor.getBoundingClientRect();
    const w = Math.max(r.width, 240);
    const left = Math.min(Math.max(8, r.left), window.innerWidth - w - 8);
    const below = window.innerHeight - r.bottom;
    pop.el.style.width = w + 'px';
    pop.el.style.left = left + 'px';
    if (below < 220 && r.top > below) { pop.el.style.top = ''; pop.el.style.bottom = (window.innerHeight - r.top + 6) + 'px'; }
    else { pop.el.style.bottom = ''; pop.el.style.top = (r.bottom + 6) + 'px'; }
  }
  function closePop() {
    if (pop.btn) pop.btn.setAttribute('aria-expanded', 'false');
    const el = $('#pop'); if (el) el.hidden = true;
    pop.anchor = pop.btn = null;
  }
  function popKey(e, inputEl) {
    if (!pop.anchor || pop.anchor !== inputEl.closest('.combo')) return false;
    const n = (pop.visible || []).length;
    if (e.key === 'ArrowDown') { pop.active = (pop.active + 1) % n; renderPop(); e.preventDefault(); return true; }
    if (e.key === 'ArrowUp') { pop.active = (pop.active - 1 + n) % n; renderPop(); e.preventDefault(); return true; }
    if (e.key === 'Enter' && pop.active >= 0 && pop.visible[pop.active]) { pickPop(pop.visible[pop.active]); e.preventDefault(); return true; }
    if (e.key === 'Escape') { closePop(); e.preventDefault(); return true; }
    return false;
  }
  document.addEventListener('mousedown', e => {
    if (pop.anchor && !pop.el.contains(e.target) && !pop.anchor.contains(e.target)) closePop();
  });
  window.addEventListener('resize', () => { closePop(); applyLayout(); });
  document.addEventListener('scroll', e => { if (pop.anchor && !pop.el.contains(e.target)) placePop(); }, true);

  const chevron = () => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 16 16'); s.setAttribute('aria-hidden', 'true');
    s.innerHTML = '<path d="M3.5 6l4.5 4.5L12.5 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
    return s;
  };

  /* =========================================================
   * 欄位元件
   * ========================================================= */

  /* 下拉＋自行輸入（單值） */
  function comboInput({ value, opts, onSet, multiline, placeholder, nullable, palette }) {
    const items = palette
      ? PALETTE.map(c => ({ value: lab(c), label: lab(c), sub: c.hex, swatch: c.hex, hex: c.hex }))
      : (opts || []).map(normOpt);
    const input = multiline
      ? h('textarea', { class: 'inp', rows: 3, placeholder: placeholder || t('chooseOrType') })
      : h('input', { class: 'inp', type: 'text', placeholder: placeholder || t('chooseOrType'), autocomplete: 'off' });
    input.value = value == null ? '' : value;
    const wrap = h('div', { class: 'combo' + (multiline ? ' multi' : '') });
    const btn = h('button', { type: 'button', class: 'combo-btn', 'aria-label': t('openList'), 'aria-expanded': 'false', 'aria-haspopup': 'listbox' }, chevron());
    const commit = v => onSet(nullable && v.trim() === '' ? null : v);
    const open = () => openPop(wrap, btn, items, {
      isSel: o => optMatches(o, input.value),
      onPick: o => { input.value = o.value; commit(o.value); if (palette) palette(o); input.dispatchEvent(new Event('picked')); }
    });
    btn.addEventListener('click', () => (pop.anchor === wrap ? closePop() : open()));
    input.addEventListener('input', () => {
      commit(input.value);
      if (pop.anchor === wrap) { pop.filter = input.value; pop.active = -1; renderPop(); }
    });
    input.addEventListener('keydown', e => {
      if (e.isComposing || e.keyCode === 229) return;
      if (popKey(e, input)) return;
      if (e.key === 'ArrowDown' && !multiline && items.length) { pop.filter = ''; open(); e.preventDefault(); }
    });
    wrap.append(input);
    if (items.length) wrap.append(btn);
    return wrap;
  }

  /* 標籤（字串陣列）＋多選下拉 */
  function tagsInput(f) {
    const root = h('div', { class: 'tags' });
    const chips = h('div', { class: 'chips' });
    const items = (f.opts || []).map(normOpt);
    const arr = () => { const v = getP(state.data, f.p); return Array.isArray(v) ? v : []; };
    const save = list => { onChange(f.p, list); drawChips(); };
    let dragFrom = -1;

    function drawChips() {
      chips.replaceChildren();
      const list = arr();
      if (!list.length) chips.append(h('span', { class: 'none' }, t('emptyTags')));
      list.forEach((v, i) => {
        const o = items.find(x => optMatches(x, v));
        chips.append(h('span', {
          class: 'chip', draggable: 'true', title: o && o.sub ? o.sub : String(v),
          ondragstart: () => { dragFrom = i; },
          ondragover: e => e.preventDefault(),
          ondrop: e => { e.preventDefault(); if (dragFrom < 0 || dragFrom === i) return; const l = arr().slice(); const [m] = l.splice(dragFrom, 1); l.splice(i, 0, m); dragFrom = -1; save(l); }
        }, (o && o.icon) || iconOf(v) ? h('i', { class: 'c-ico', 'aria-hidden': 'true' }, (o && o.icon) || iconOf(v)) : null,
        h('span', null, String(v)), h('button', { type: 'button', 'aria-label': t('remove') + ' ' + v, onclick: () => { const l = arr().slice(); l.splice(i, 1); sfx('click'); save(l); } }, '✕')));
      });
      if (f.max && list.length > f.max) chips.append(h('span', { class: 'count-warn' }, '⚠ ' + t('max').replace('{n}', f.max)));
    }
    const input = h('input', { class: 'inp', type: 'text', placeholder: t('typeAndEnter'), autocomplete: 'off', 'aria-label': lab(f) });
    const combo = h('div', { class: 'combo' }, input);
    const btn = h('button', { type: 'button', class: 'combo-btn', 'aria-label': t('openList'), 'aria-expanded': 'false', 'aria-haspopup': 'listbox' }, chevron());
    const toggle = o => {
      const l = arr().slice();
      const idx = l.findIndex(v => optMatches(o, v));
      if (idx >= 0) l.splice(idx, 1); else l.push(o.value);
      save(l);
    };
    const open = () => openPop(combo, btn, items, { multi: true, isSel: o => arr().some(v => optMatches(o, v)), onPick: toggle });
    btn.addEventListener('click', () => (pop.anchor === combo ? closePop() : open()));
    input.addEventListener('input', () => { if (pop.anchor === combo) { pop.filter = input.value; pop.active = -1; renderPop(); } });
    input.addEventListener('keydown', e => {
      if (e.isComposing || e.keyCode === 229) return; // 中文輸入法選字中
      if (popKey(e, input)) return;
      if (e.key === 'ArrowDown' && items.length) { open(); e.preventDefault(); return; }
      if (e.key === 'Enter' || e.key === ',' || e.key === '，') {
        e.preventDefault();
        const v = input.value.trim();
        if (!v) return;
        const l = arr().slice();
        if (!l.includes(v)) { l.push(v); save(l); sfx('tick'); }
        input.value = ''; if (pop.anchor === combo) { pop.filter = ''; renderPop(); }
      } else if (e.key === 'Backspace' && !input.value && arr().length) {
        const l = arr().slice(); l.pop(); save(l);
      }
    });
    if (items.length) combo.append(btn);
    drawChips();
    root.append(chips, combo);
    return root;
  }

  function switchInput(checked, onSet) {
    const inp = h('input', { type: 'checkbox', role: 'switch', checked });
    const state_ = h('span', { class: 'state' }, checked ? t('set.on') : t('set.off'));
    inp.addEventListener('change', () => { state_.textContent = inp.checked ? t('set.on') : t('set.off'); sfx('toggle'); onSet(inp.checked); });
    return h('label', { class: 'switch' }, inp, h('span', { class: 'track' }), state_);
  }

  function numberInput(value, f, onSet) {
    const inp = h('input', { type: 'number', inputmode: 'numeric', value: value ?? '', min: f.min, max: f.max });
    const clamp = n => { if (f.min != null) n = Math.max(f.min, n); if (f.max != null) n = Math.min(f.max, n); return n; };
    const set = n => { inp.value = n; onSet(n); };
    inp.addEventListener('input', () => { const n = Number(inp.value); if (inp.value !== '' && !Number.isNaN(n)) onSet(n); });
    inp.addEventListener('blur', () => { if (inp.value === '' || Number.isNaN(Number(inp.value))) set(clamp(f.min ?? 0)); else set(clamp(Number(inp.value))); });
    return h('div', { class: 'stepper' },
      h('button', { type: 'button', 'aria-label': '−', onclick: () => { sfx('click'); set(clamp((Number(inp.value) || 0) - 1)); } }, '−'),
      inp,
      h('button', { type: 'button', 'aria-label': '+', onclick: () => { sfx('click'); set(clamp((Number(inp.value) || 0) + 1)); } }, '+'));
  }

  const validHex = s => /^#?[0-9a-f]{6}$/i.test(String(s || '').trim());
  const normHex = s => ('#' + String(s).trim().replace(/^#/, '')).toUpperCase();

  /* 顏色列：色塊＋色碼＋名稱（色票下拉） */
  function colorRow(obj, onSet, onRemove) {
    const cur = Object.assign({ name: '', hex: '#3FA9F5' }, obj || {});
    const picker = h('input', { type: 'color', value: validHex(cur.hex) ? normHex(cur.hex) : '#000000', 'aria-label': t('pickColor') });
    const hex = h('input', { class: 'inp hex', type: 'text', value: cur.hex || '', maxlength: 7, 'aria-label': t('hex'), spellcheck: 'false' });
    const emit = () => onSet({ ...cur });
    picker.addEventListener('input', () => { cur.hex = picker.value.toUpperCase(); hex.value = cur.hex; emit(); });
    hex.addEventListener('input', () => { cur.hex = hex.value.trim(); if (validHex(cur.hex)) { cur.hex = normHex(cur.hex); picker.value = cur.hex; } emit(); });
    hex.addEventListener('blur', () => { if (validHex(hex.value)) hex.value = normHex(hex.value); });
    const name = comboInput({
      value: cur.name, placeholder: t('colorName'),
      onSet: v => { cur.name = v; emit(); },
      palette: o => { cur.name = o.value; cur.hex = o.hex; hex.value = o.hex; picker.value = o.hex; emit(); }
    });
    return h('div', { class: 'color-row' },
      h('span', { class: 'color-swatch' }, picker), hex, h('div', { class: 'name-wrap' }, name),
      onRemove ? h('button', { type: 'button', class: 'btn icon sm danger', 'aria-label': t('remove'), onclick: onRemove }, '✕') : h('span'));
  }

  function colorListInput(f) {
    const root = h('div');
    const arr = () => (Array.isArray(getP(state.data, f.p)) ? getP(state.data, f.p) : []);
    function draw() {
      root.replaceChildren();
      const list = arr();
      if (!list.length) root.append(h('div', { class: 'empty-list' }, t('emptyList')));
      list.forEach((c, i) => root.append(colorRow(c,
        v => { const l = arr().slice(); l[i] = v; onChange(f.p, l); },
        () => { const l = arr().slice(); l.splice(i, 1); sfx('click'); onChange(f.p, l); draw(); })));
      root.append(h('div', { class: 'add-row' }, h('button', {
        type: 'button', class: 'btn sm',
        onclick: () => { const used = arr().map(c => (c.hex || '').toUpperCase()); const p = PALETTE.find(c => !used.includes(c.hex)) || PALETTE[0]; onChange(f.p, [...arr(), { name: lab(p), hex: p.hex }]); sfx('click'); draw(); }
      }, '＋ ' + t('add'))));
    }
    draw();
    return root;
  }

  /* 物件清單（象徵意象、修訂紀錄） */
  function objListInput(f) {
    const root = h('div', { class: 'obj-list' });
    const arr = () => (Array.isArray(getP(state.data, f.p)) ? getP(state.data, f.p) : []);
    function draw() {
      root.replaceChildren();
      const list = arr();
      if (!list.length) root.append(h('div', { class: 'empty-list' }, t('emptyList')));
      list.forEach((item, i) => {
        const fields = h('div', { class: 'obj-fields' });
        f.sub.forEach(sf => {
          const val = item ? item[sf.k] : '';
          const set = v => { const l = clone(arr()); l[i] = Object.assign({}, l[i], { [sf.k]: v }); onChange(f.p, l); };
          let ctl;
          if (sf.num) ctl = numberInput(val, { min: 1 }, set);
          else if (sf.date) { ctl = h('input', { class: 'inp', type: 'date', value: val || '' }); ctl.addEventListener('input', () => set(ctl.value)); }
          else ctl = comboInput({ value: val, opts: sf.opts, onSet: set, multiline: sf.multi });
          fields.append(h('div', null, h('span', { class: 'mini-lab' }, lab(sf)), ctl));
        });
        root.append(h('div', { class: 'obj-item' },
          h('span', { class: 'idx' }, i + 1), fields,
          h('div', { class: 'obj-tools' },
            h('button', { type: 'button', class: 'btn icon sm', 'aria-label': '↑', disabled: i === 0, onclick: () => { const l = clone(arr()); [l[i - 1], l[i]] = [l[i], l[i - 1]]; onChange(f.p, l); sfx('click'); draw(); } }, '↑'),
            h('button', { type: 'button', class: 'btn icon sm', 'aria-label': '↓', disabled: i === list.length - 1, onclick: () => { const l = clone(arr()); [l[i + 1], l[i]] = [l[i], l[i + 1]]; onChange(f.p, l); sfx('click'); draw(); } }, '↓'),
            h('button', { type: 'button', class: 'btn icon sm danger', 'aria-label': t('remove'), onclick: () => { const l = clone(arr()); l.splice(i, 1); onChange(f.p, l); sfx('click'); draw(); } }, '✕'))));
      });
      root.append(h('div', { class: 'add-row' }, h('button', {
        type: 'button', class: 'btn sm',
        onclick: () => {
          const item = clone(f.item);
          if ('version' in item) item.version = Number(getP(state.data, 'meta.version')) || list.length + 1;
          if ('date' in item) item.date = new Date().toISOString().slice(0, 10);
          onChange(f.p, [...arr(), item]); sfx('click'); draw();
          const last = root.querySelector('.obj-item:last-of-type .inp'); if (last) last.focus();
        }
      }, '＋ ' + t('add'))));
    }
    draw();
    return root;
  }

  /* 可為 null 的物件（學習反思） */
  function nullObjInput(f) {
    const root = h('div');
    const cur = () => getP(state.data, f.p);
    function draw() {
      root.replaceChildren();
      const v = cur();
      const on = v != null && typeof v === 'object';
      root.append(h('div', { style: { marginBottom: on ? '12px' : '0' } }, switchInput(on, en => {
        onChange(f.p, en ? Object.assign(clone(f.item), (typeof cur() === 'object' && cur()) || {}) : null); draw();
      })));
      if (!on) { root.append(h('p', { class: 'hint', style: { marginTop: '8px' } }, t('reflectOff'))); return; }
      const grid = h('div', { class: 'obj-fields' });
      f.sub.forEach(sf => {
        grid.append(h('div', null, h('span', { class: 'mini-lab' }, lab(sf)),
          comboInput({ value: v[sf.k] ?? '', opts: sf.opts, multiline: sf.multi, onSet: val => { const o = Object.assign({}, cur(), { [sf.k]: val }); onChange(f.p, o); } })));
      });
      root.append(grid);
    }
    draw();
    return root;
  }

  /* 提示詞（Gemini 中／英、Sora） */
  function promptsInput(f) {
    const root = h('div');
    const areas = {};
    root.append(h('div', { class: 'prompt-tools' },
      h('button', {
        type: 'button', class: 'btn primary',
        onclick: async () => {
          const has = f.keys.some(k => !isEmpty(getP(state.data, f.p + '.' + k.k)));
          if (has && !(await confirmBox(t('confirmGenerate')))) return;
          const g = generatePrompts(state.data);
          f.keys.forEach(k => { onChange(f.p + '.' + k.k, g[k.k]); areas[k.k].value = g[k.k]; areas[k.k].dispatchEvent(new Event('sync')); });
          toast('✨ ' + t('generate'), 'ok');
        }
      }, '✨ ' + t('generate'))));
    f.keys.forEach(k => {
      const path = f.p + '.' + k.k;
      const ta = h('textarea', { class: 'inp', rows: 7, spellcheck: 'false', placeholder: '—' });
      ta.value = getP(state.data, path) ?? '';
      areas[k.k] = ta;
      const meta = h('span', { class: 'meta' });
      const upd = () => { meta.textContent = ta.value.length + ' ' + t('chars'); };
      upd();
      ta.addEventListener('input', () => { onChange(path, ta.value === '' ? null : ta.value); upd(); });
      ta.addEventListener('sync', upd);
      root.append(h('section', { class: 'prompt-card' },
        h('header', null, h('strong', null, lab(k), meta),
          h('span', null,
            h('button', { type: 'button', class: 'btn sm ghost', onclick: () => copyText(ta.value) }, '📋 ' + t('copy')), ' ',
            h('button', { type: 'button', class: 'btn sm ghost danger', onclick: () => { ta.value = ''; onChange(path, null); upd(); sfx('click'); } }, t('clear')))),
        ta));
    });
    return root;
  }

  async function copyText(s) {
    try { await navigator.clipboard.writeText(s); }
    catch (e) { const ta = h('textarea', { style: { position: 'fixed', opacity: '0' } }); ta.value = s; document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
    toast(t('copied'), 'ok');
  }

  /* 欄位卡 */
  function fieldCard(f) {
    const v = getP(state.data, f.p);
    const set = val => onChange(f.p, val);
    const id = 'f_' + f.p.replace(/\./g, '_');
    let ctl;
    switch (f.type) {
      case 'text': ctl = h('input', { class: 'inp', id, type: 'text', value: v ?? '' }); ctl.addEventListener('input', () => set(f.nullable && !ctl.value ? null : ctl.value)); break;
      case 'textarea': ctl = comboInput({ value: v, opts: f.opts, onSet: set, multiline: true, nullable: f.nullable }); break;
      case 'combo': ctl = comboInput({ value: v, opts: f.opts, onSet: set, nullable: f.nullable }); break;
      case 'tags': ctl = tagsInput(f); break;
      case 'bool': ctl = switchInput(!!v, set); break;
      case 'number': ctl = numberInput(v, f, set); break;
      case 'date': ctl = h('input', { class: 'inp', id, type: 'date', value: v || '' }); ctl.addEventListener('input', () => set(ctl.value)); break;
      case 'color': ctl = colorRow(v, set); break;
      case 'colorlist': ctl = colorListInput(f); break;
      case 'objlist': ctl = objListInput(f); break;
      case 'nullobj': ctl = nullObjInput(f); break;
      case 'prompts': ctl = promptsInput(f); break;
      default: ctl = h('span', null, String(v));
    }
    const first = ctl.matches && ctl.matches('.inp') ? ctl : ctl.querySelector && ctl.querySelector('.inp');
    if (first && !first.id) first.id = id;
    const help = settings.lang === 'en' ? f.hen : f.hzh;
    const picker = PICKERS[f.p] ? pickerGrid(f, ctl) : null;
    return h('div', { class: 'field' + (f.wide || picker ? ' wide' : '') + (picker ? ' has-pick' : '') },
      h('div', { class: 'f-label' },
        h('label', { for: id }, h('span', { class: 'f-ico', 'aria-hidden': 'true' }, f.icon || '•'), lab(f)),
        h('span', { class: 'f-key', title: f.p }, f.p)),
      help ? h('p', { class: 'f-help' }, help) : null,
      picker,
      ctl);
  }

  /* 圖片選擇卡：點示意圖即填入值，與下拉／自行輸入同步 */
  function pickerGrid(f, ctl) {
    const inp = ctl.querySelector('.inp');
    const label = it => settings.lang === 'en' ? (it.en || toEn[it.v] || it.v) : (toZh[it.v] && toZh[it.v] !== it.v ? toZh[it.v] + '（' + it.v + '）' : it.v);
    const valueOf = it => settings.lang === 'en' && it.en ? it.en : it.v;
    const match = (it, v) => v != null && [it.v, it.en, toEn[it.v], toZh[it.v]].includes(v);
    const grid = h('div', { class: 'pick-grid', role: 'radiogroup', 'aria-label': lab(f) });
    const sync = () => { const v = getP(state.data, f.p); $$('.pick', grid).forEach((b, i) => { const on = match(PICKERS[f.p][i], v); b.classList.toggle('on', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); }); };
    PICKERS[f.p].forEach(it => grid.append(h('button', {
      type: 'button', role: 'radio', class: 'pick', title: label(it),
      onclick: () => { const v = valueOf(it); onChange(f.p, v); if (inp) inp.value = v; sfx('tick'); sync(); }
    }, h('img', { src: 'images/picker/' + it.img + '.svg', alt: '', loading: 'lazy', width: 160, height: 110 }), h('span', null, label(it)))));
    if (inp) { inp.addEventListener('input', sync); inp.addEventListener('picked', sync); }
    sync();
    return grid;
  }

  /* =========================================================
   * 畫面：導覽 / 章節 / 預覽
   * ========================================================= */
  const isStudent = () => getP(state.data, 'meta.mode') === 'student';
  const visibleFields = s => s.fields.filter(f => !(f.adv && isStudent()));

  function fieldFilled(f) {
    const v = getP(state.data, f.p);
    if (f.type === 'bool') return typeof v === 'boolean';
    if (f.type === 'color') return v && validHex(v.hex) && !!v.name;
    if (f.type === 'prompts') return f.keys.some(k => !isEmpty(getP(state.data, f.p + '.' + k.k)));
    if (f.type === 'nullobj') return v != null;
    if (f.p === 'revision_notes' || f.p === 'color_system.avoid_colors') return Array.isArray(v); // 可以是空陣列
    if (f.nullable && v === null) return true;
    return !isEmpty(v);
  }
  function sectionProgress(s) {
    const fs = visibleFields(s);
    const done = fs.filter(fieldFilled).length;
    return { done, total: fs.length };
  }

  function renderNav() {
    const ol = $('#navList');
    ol.replaceChildren();
    SECTIONS.forEach(s => {
      const { done, total } = sectionProgress(s);
      ol.append(h('li', null, h('button', {
        type: 'button', class: s.id === state.section ? 'on' : '', 'aria-current': s.id === state.section ? 'page' : null, dataset: { sec: s.id },
        style: { '--sc': s.color },
        onclick: () => goSection(s.id)
      }, h('span', { class: 'n-ico', 'aria-hidden': 'true' }, s.icon), h('span', { class: 'n-label' }, lab(s)),
      h('span', { class: 'n-dot' + (done === total ? ' full' : '') }, done === total ? '✓' : done + '/' + total))));
    });
    const on = ol.querySelector('.on');
    if (on && on.scrollIntoView && document.body.dataset.ori !== 'landscape') on.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  function updateProgress() {
    let d = 0, tt = 0;
    SECTIONS.forEach(s => { const p = sectionProgress(s); d += p.done; tt += p.total; });
    const pct = tt ? Math.round((d / tt) * 100) : 0;
    $('#progressPct').textContent = pct + '%';
    $('#progressBar').style.width = pct + '%';
    $$('#navList button').forEach(b => {
      const s = SECTIONS.find(x => x.id === b.dataset.sec); const p = sectionProgress(s);
      const dot = b.querySelector('.n-dot'); dot.textContent = p.done === p.total ? '✓' : p.done + '/' + p.total;
      dot.classList.toggle('full', p.done === p.total);
    });
  }

  function goSection(id) {
    closePop();
    state.section = id;
    sfx('click');
    renderNav();
    renderSection();
    persist();
    const ed = $('#editor'); ed.scrollTop = 0; ed.focus({ preventScroll: true });
  }

  function renderSection() {
    const s = SECTIONS.find(x => x.id === state.section) || SECTIONS[0];
    const i = SECTIONS.indexOf(s);
    const ed = $('#editor');
    const fields = h('div', { class: 'fields' });
    visibleFields(s).forEach((f, k) => { const c = fieldCard(f); c.style.animationDelay = (k * 25) + 'ms'; fields.append(c); });
    const prev = SECTIONS[i - 1], next = SECTIONS[i + 1];
    ed.style.setProperty('--sc', s.color);
    document.body.style.setProperty('--sc', s.color);
    const head = h('header', { class: 'sec-head' },
      h('div', { class: 'sec-ico', 'aria-hidden': 'true' }, s.icon),
      h('div', { class: 'sec-text' }, h('p', { class: 'kicker' }, String(i + 1).padStart(2, '0') + ' / ' + SECTIONS.length), h('h2', null, lab(s)), h('p', null, settings.lang === 'en' ? s.den : s.dzh)),
      h('div', { class: 'sec-steps', 'aria-hidden': 'true' }, SECTIONS.map((x, k) => h('i', { class: k === i ? 'on' : k < i ? 'past' : '', style: { background: x.color } }))));
    head.style.backgroundImage = 'linear-gradient(90deg, var(--head-fade) 38%, transparent 78%), url("' + s.img + '")';
    ed.replaceChildren(...[
      head,
      isStudent() && s.fields.some(f => f.adv) ? h('div', { class: 'banner' }, '🎒', h('span', null, t('studentHint'))) : null,
      fields,
      h('div', { class: 'sec-foot' },
        prev ? h('button', { type: 'button', class: 'btn ghost', onclick: () => goSection(prev.id) }, '← ' + t('prev') + '：' + lab(prev)) : h('span'),
        next ? h('button', { type: 'button', class: 'btn', onclick: () => goSection(next.id) }, t('next') + '：' + lab(next) + ' →') : h('span'))
    ].filter(Boolean));
    updateProgress();
  }

  /* 預覽 */
  const CHIP_COLORS = ['#E0246C', '#3B82F6', '#F59E0B', '#14B8A6', '#8B5CF6', '#F97316', '#22A35A', '#0EA5E9'];
  let pvTimer = null;
  function schedulePreview() { clearTimeout(pvTimer); pvTimer = setTimeout(renderPreview, 120); }
  const luminance = hex => { const n = parseInt(hex.slice(1), 16); const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255; return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };

  function renderPreview() {
    const raw = $('#rawJson');
    if (document.activeElement !== raw) raw.value = JSON.stringify(state.data, null, 2);
    const d = state.data;
    const g = p => getP(d, p);
    const prim = g('color_system.primary') || {};
    const secs = (g('color_system.secondary') || []).filter(c => c && validHex(c.hex));
    const colors = [validHex(prim.hex) ? { name: prim.name, hex: normHex(prim.hex) } : null, ...secs.map(c => ({ name: c.name, hex: normHex(c.hex) }))].filter(Boolean);
    const c1 = colors[0] ? colors[0].hex : '#FFC83D', c2 = colors[1] ? colors[1].hex : c1, c3 = colors[2] ? colors[2].hex : c2;
    const type = String(g('visual_style.logo_type') || '');
    const name = g('typography.include_text') ? (g('typography.text_content') || g('brand_strategy.brand_name')) : g('brand_strategy.brand_name');
    const font = String(g('typography.font_style') || '');
    const spacing = String(g('typography.letter_spacing') || '');
    const sym = (g('design_core.symbols') || []).filter(s => s && (s.element || s.meaning));
    const emojiFor = s => {
      const e = (s && s.element) || '';
      const map = [['書', '📖'], ['book', '📖'], ['紙飛機', '✈️'], ['飛機', '✈️'], ['翅膀', '🪽'], ['羽毛', '🪶'], ['光', '✨'], ['電路', '🔌'], ['眼', '👁️'], ['樹', '🌱'], ['苗', '🌱'], ['燈泡', '💡'], ['星', '⭐'], ['地球', '🌏'], ['筆', '✏️'], ['微笑', '😊'], ['本子', '📓']];
      const hit = map.find(([k]) => e.toLowerCase().includes(k.toLowerCase()));
      return hit ? hit[1] : '◆';
    };
    const markClass = 'mark' + (/badge|徽章/i.test(type) ? ' badge' : '') + (/word|文字標/i.test(type) ? ' word' : '');
    const markInner = /word|文字標/i.test(type) ? (name || 'Aa').slice(0, 4) : emojiFor(sym[0]);
    const nameCls = 'brief-name' + (/手寫|hand/i.test(font) ? ' hand' : '') + (/細|thin/i.test(font) ? ' thin' : '') + (/拉寬|wide/i.test(spacing) ? ' wide' : '');
    const tags = arr => h('div', { class: 'mini-chips' }, (arr || []).filter(Boolean).map((x, k) => h('span', { style: { '--tc': CHIP_COLORS[k % CHIP_COLORS.length] } }, iconOf(x) ? iconOf(x) + ' ' : '', x)));
    const kv = rows => h('dl', { class: 'kv' }, rows.filter(r => !isEmpty(r[1])).map(([k, v]) => [h('dt', null, k), h('dd', null, Array.isArray(v) ? v.join('、') : String(v))]));
    const hero = h('div', { class: 'brief-hero', style: { '--c1': c1, '--c2': c2, '--c3': c3 } },
      h('div', { class: markClass, 'aria-hidden': 'true' }, markInner),
      name ? h('p', { class: nameCls, style: { color: luminance(c2) > 0.85 ? 'var(--text)' : c2 } }, name) : null,
      h('p', { class: 'brief-tag' }, [g('brand_strategy.theme_core'), type, g('composition.layout')].filter(Boolean).join(' · ')));
    hero.style.setProperty('--c1', c1); hero.style.setProperty('--c2', c2); hero.style.setProperty('--c3', c3);

    const palette = h('div', { class: 'palette', title: t('sumPalette') }, colors.map(c => h('div', { class: luminance(c.hex) < 0.5 ? 'darkc' : '', style: { background: c.hex } }, c.hex)));

    $('#pvSummary').replaceChildren(h('div', { class: 'brief' },
      hero,
      colors.length ? palette : null,
      h('section', { class: 'brief-sec', style: { '--bc': '#E0246C' } }, h('h4', null, '🎯 ' + t('sumBrand')), kv([
        [settings.lang === 'en' ? 'Name' : '名稱', g('brand_strategy.brand_name')],
        [settings.lang === 'en' ? 'Vision' : '願景', g('brand_strategy.vision')],
        [t('sumAudience'), [g('brand_strategy.target_audience.group'), g('brand_strategy.target_audience.age_range')].filter(Boolean).join(' · ')],
        [settings.lang === 'en' ? 'Personality' : '性格', [...(g('brand_strategy.personality.traits') || []), g('brand_strategy.personality.energy')].filter(Boolean)]
      ]), h('div', { style: { marginTop: '8px' } }, tags([...(g('brand_strategy.competency_keywords') || []), ...(g('brand_strategy.core_values') || [])]))),
      sym.length ? h('section', { class: 'brief-sec', style: { '--bc': '#F59E0B' } }, h('h4', null, '💡 ' + t('sumSymbols')),
        h('ul', { class: 'sym-list' }, sym.map(s => h('li', null, h('span', null, emojiFor(s)), h('span', null, h('b', null, s.element || '—'), s.meaning ? '：' + s.meaning : ''))))) : null,
      h('section', { class: 'brief-sec', style: { '--bc': '#8B5CF6' } }, h('h4', null, '🎨 ' + t('sumStyle')), tags([...(g('visual_style.styles') || []), ...(g('design_core.emotional_atmosphere') || [])]),
        g('design_core.style_metaphor') ? h('p', { class: 'hint', style: { marginTop: '8px' } }, '「' + g('design_core.style_metaphor') + '」') : null),
      h('section', { class: 'brief-sec', style: { '--bc': '#22A35A' } }, h('h4', null, '🛠️ ' + t('sumTech')), kv([
        [settings.lang === 'en' ? 'Ratio' : '比例', g('technical_specs.aspect_ratio')],
        [settings.lang === 'en' ? 'Background' : '背景', g('technical_specs.background')],
        [settings.lang === 'en' ? 'Uses' : '應用', g('technical_specs.applications')],
        [settings.lang === 'en' ? 'Variations' : '版本數', g('output_requests.variations')],
        [t('sumModel'), g('meta.target_model')]
      ]))));
  }

  function renderAll() {
    renderNav();
    renderSection();
    renderPreview();
    updateSaveState();
  }

  /* =========================================================
   * 提示詞產生器
   * ========================================================= */
  function generatePrompts(d) {
    const g = p => getP(d, p);
    const list = v => (Array.isArray(v) ? v.filter(x => !isEmpty(x)) : []);
    const tz = v => (v == null ? '' : (toZh[v] || v));
    const te = v => (v == null ? '' : (toEn[v] || v));
    const zhJoin = a => a.map(tz).join('、');
    const enJoin = a => a.map(te).join(', ');
    const name = g('brand_strategy.brand_name') || 'Logo';
    const prim = g('color_system.primary') || {};
    const secs = list(g('color_system.secondary'));
    const syms = list(g('design_core.symbols')).filter(s => s.element);
    const type = g('visual_style.logo_type');
    const includeText = !!g('typography.include_text');
    const text = g('typography.text_content') || name;
    const hid = g('typography.hidden_letterform') || {};
    const rat = g('output_requests.design_rationale') || {};
    const nVar = g('output_requests.variations') || 3;
    const neg = list(g('negative_prompt'));
    const terms = list(g('style_control_terms'));

    /* ----- Gemini 中文：設計理念描述＋結構條列 ----- */
    const zh = [];
    zh.push(`設計一款「${name}」的 Logo。`);
    const pos = [];
    if (g('brand_strategy.target_audience.group')) pos.push(`服務${tz(g('brand_strategy.target_audience.age_range')) ? ' ' + tz(g('brand_strategy.target_audience.age_range')) + ' ' : ''}${tz(g('brand_strategy.target_audience.group'))}`);
    if (g('brand_strategy.theme_core')) pos.push(`核心精神是「${tz(g('brand_strategy.theme_core'))}」`);
    if (list(g('brand_strategy.competency_keywords')).length) pos.push(`素養關鍵詞為${zhJoin(list(g('brand_strategy.competency_keywords')))}`);
    if (g('brand_strategy.vision')) pos.push(`願景：${tz(g('brand_strategy.vision'))}`);
    const pers = [...list(g('brand_strategy.personality.traits')), g('brand_strategy.personality.energy'), g('brand_strategy.personality.locality')].filter(Boolean).map(tz);
    let posLine = pos.join('，');
    if (pers.length) posLine += `；性格${pers.join('、')}`;
    if (list(g('brand_strategy.core_values')).length) posLine += `；核心價值：${zhJoin(list(g('brand_strategy.core_values')))}`;
    if (posLine) zh.push(`‧品牌定位：${posLine}。`);
    const st = [type ? `${tz(type)}（${type}）` : '', ...list(g('visual_style.styles')).map(tz)].filter(Boolean);
    if (st.length) zh.push(`‧風格設定：${st.join('，')}。`);
    if (syms.length) {
      let s = syms.map(x => tz(x.element) + (x.meaning ? `（${tz(x.meaning)}）` : '')).join('，');
      if (list(g('design_core.emotional_atmosphere')).length) s += `；整體氛圍${zhJoin(list(g('design_core.emotional_atmosphere')))}`;
      if (g('design_core.style_metaphor')) s += `；感覺${tz(g('design_core.style_metaphor'))}`;
      zh.push(`‧圖像元素：${s}。`);
    }
    const comp = [tz(g('composition.layout')), tz(g('composition.symmetry')), g('composition.negative_space') ? '運用負形設計' : '', g('composition.detachable_icon') ? '圖示可獨立拆分為 icon' : '', '畫面簡潔不擁擠'].filter(Boolean);
    zh.push(`‧構圖：${comp.join('，')}。`);
    const col = [];
    const tone = [tz(g('color_system.scheme')), tz(g('color_system.saturation'))].filter(Boolean).join('、');
    if (tone) col.push(tone);
    let pc = '';
    if (prim.name || prim.hex) pc = `${tz(prim.name) || ''} ${prim.hex || ''}`.trim() + ' 為主色';
    if (secs.length) pc += (pc ? '，' : '') + secs.map(c => `${tz(c.name) || ''} ${c.hex || ''}`.trim()).join('、') + ' 為輔色';
    if (pc) col.push(pc);
    if (g('color_system.gradient')) col.push(tz(g('color_system.gradient')));
    if (list(g('color_system.avoid_colors')).length) col.push('避免使用' + zhJoin(list(g('color_system.avoid_colors'))));
    if (g('color_system.monochrome_version')) col.push('需提供黑白單色版本');
    if (col.length) zh.push(`‧色彩：${col.join('；')}。${g('color_system.color_emotion') ? '色彩情緒：' + tz(g('color_system.color_emotion')) + '。' : ''}`);
    if (includeText) {
      const ft = [tz(g('typography.font_style')), g('typography.letter_spacing') ? '字距' + tz(g('typography.letter_spacing')) : ''].filter(Boolean).join('、');
      zh.push(`‧字體：文字為「${text}」${ft ? '，' + ft : ''}，字形必須正確、清楚易讀。`);
    } else {
      zh.push(`‧字體：Logo 不直接出現文字${hid.enabled && hid.letters ? `，需隱性融入「${hid.letters}」${hid.method ? '（' + tz(hid.method) + '）' : ''}` : ''}。`);
    }
    const tech = [...list(g('technical_specs.quality')).map(tz), tz(g('technical_specs.background')), g('technical_specs.aspect_ratio') ? tz(g('technical_specs.aspect_ratio')) + ' 比例' : ''].filter(Boolean);
    if (g('technical_specs.favicon_ready')) tech.push('可作為網站圖示（Favicon）');
    if (g('technical_specs.dark_background_variant')) tech.push('提供深色背景適應版');
    let techLine = tech.join('、');
    if (list(g('technical_specs.applications')).length) techLine += `，適用於${zhJoin(list(g('technical_specs.applications')))}`;
    if (techLine) zh.push(`‧技術需求：${techLine}。`);
    if (terms.length) zh.push(`‧風格控制詞：${terms.join(', ')}。`);
    if (neg.length) zh.push(`‧避免：${neg.join(', ')}。`);
    zh.push(`‧請產生 ${nVar} 個版本${rat.required ? `，並附 ${tz(rat.length) || '80–120字'}設計理念說明${rat.focus ? '，解釋' + tz(rat.focus) : ''}` : ''}。`);

    /* ----- Gemini 英文 ----- */
    const en = [];
    const typeEn = type ? te(type).toLowerCase() : 'logo';
    let first = `Design a ${typeEn}${/logo/i.test(typeEn) ? '' : ' logo'} for "${name}"${toEn[name] ? ` ("${toEn[name]}")` : ''}`;
    const aud = [te(g('brand_strategy.target_audience.group')), te(g('brand_strategy.target_audience.age_range'))].filter(Boolean).join(' ');
    if (aud) first += `, serving ${aud}`;
    en.push(first + '.');
    if (g('brand_strategy.theme_core')) en.push(`Core idea: ${te(g('brand_strategy.theme_core'))}${list(g('brand_strategy.competency_keywords')).length ? '; keywords: ' + enJoin(list(g('brand_strategy.competency_keywords'))) : ''}.`);
    if (g('brand_strategy.vision')) en.push(`Vision: ${te(g('brand_strategy.vision'))}.`);
    if (pers.length) en.push(`Personality: ${[...list(g('brand_strategy.personality.traits')), g('brand_strategy.personality.energy'), g('brand_strategy.personality.locality')].filter(Boolean).map(te).join(', ')}.`);
    if (list(g('brand_strategy.core_values')).length) en.push(`Core values: ${enJoin(list(g('brand_strategy.core_values')))}.`);
    if (list(g('visual_style.styles')).length) en.push(`Style: ${enJoin(list(g('visual_style.styles')))}.`);
    if (syms.length) en.push(`Icon: ${syms.map(x => te(x.element) + (x.meaning ? ` (${te(x.meaning)})` : '')).join(', ')}.`);
    if (list(g('design_core.emotional_atmosphere')).length) en.push(`Mood: ${enJoin(list(g('design_core.emotional_atmosphere')))}${g('design_core.style_metaphor') ? `, feeling ${te(g('design_core.style_metaphor'))}` : ''}.`);
    const compEn = [te(g('composition.layout')), te(g('composition.symmetry')), g('composition.negative_space') ? 'clever use of negative space' : '', g('composition.detachable_icon') ? 'icon usable on its own' : ''].filter(Boolean);
    if (compEn.length) en.push(`Composition: ${compEn.join(', ')}, clean and uncluttered.`);
    const colEn = [te(g('color_system.scheme')), te(g('color_system.saturation'))].filter(Boolean);
    let ce = colEn.length ? `Colors: ${colEn.join(', ')}` : 'Colors:';
    if (prim.hex) ce += `; ${te(prim.name) ? te(prim.name).toLowerCase() + ' ' : ''}${prim.hex} primary`;
    if (secs.length) ce += `, ${secs.map(c => `${te(c.name) ? te(c.name).toLowerCase() + ' ' : ''}${c.hex}`).join(' and ')} accents`;
    if (g('color_system.gradient')) ce += `; ${te(g('color_system.gradient'))}`;
    if (list(g('color_system.avoid_colors')).length) ce += `; avoid ${enJoin(list(g('color_system.avoid_colors')))}`;
    if (g('color_system.monochrome_version')) ce += '; must also work in black and white';
    en.push(ce + '.');
    if (includeText) en.push(`Text: exactly "${text}"${/[一-鿿]/.test(text) ? ' in Traditional Chinese characters' : ''}${g('typography.font_style') ? ', ' + te(g('typography.font_style')) + ' lettering' : ''}${g('typography.letter_spacing') ? ' with ' + te(g('typography.letter_spacing')) + ' letter spacing' : ''}; characters must be correct and legible.`);
    else en.push(`No visible text in the logo${hid.enabled && hid.letters ? `; subtly integrate the letters "${hid.letters}"${hid.method ? ' (' + te(hid.method) + ')' : ''}` : ''}.`);
    const techEn = [...list(g('technical_specs.quality')).map(te), te(g('technical_specs.background')), g('technical_specs.aspect_ratio') ? te(g('technical_specs.aspect_ratio')) + ' aspect ratio' : ''].filter(Boolean);
    if (g('technical_specs.favicon_ready')) techEn.push('works as a favicon');
    if (g('technical_specs.dark_background_variant')) techEn.push('include a dark-background variant');
    if (techEn.length) en.push(`Technical: ${techEn.join(', ')}${list(g('technical_specs.applications')).length ? ', for ' + enJoin(list(g('technical_specs.applications'))) : ''}.`);
    if (terms.length) en.push(terms.join(', ') + '.');
    en.push(`Generate ${nVar} variations${rat.required ? ` with a design rationale (${te(rat.length) || '80–120 characters'})${rat.focus ? ' explaining ' + te(rat.focus) : ''}` : ''}.`);
    if (neg.length) en.push(`Avoid: ${neg.join(', ')}.`);

    /* ----- Sora 英文：光影、材質、空間感、動態 ----- */
    const so = [];
    so.push(`A short cinematic brand-identity reveal for the logo "${name}"${toEn[name] ? ` ("${toEn[name]}")` : ''}.`);
    if (syms.length) so.push(`The mark is built from ${syms.map(x => te(x.element)).join(', ')}, symbolizing ${syms.map(x => te(x.meaning)).filter(Boolean).join(', ') || 'the brand values'}.`);
    if (g('design_core.style_metaphor')) so.push(`Overall feeling: ${te(g('design_core.style_metaphor'))}.`);
    if (list(g('design_core.emotional_atmosphere')).length) so.push(`Atmosphere: ${enJoin(list(g('design_core.emotional_atmosphere')))}.`);
    const is3d = list(g('visual_style.styles')).some(s => /3D|立體/i.test(s));
    so.push(`Lighting: soft studio light with gentle highlights${is3d ? ' and soft 3D shadows' : ''}.`);
    so.push(`Material: ${is3d ? 'smooth matte surfaces with subtle depth' : 'clean flat vector shapes with crisp edges'}${list(g('visual_style.styles')).length ? ', ' + enJoin(list(g('visual_style.styles'))) : ''}.`);
    if (prim.hex) so.push(`Palette: ${[prim, ...secs].map(c => `${te(c.name) ? te(c.name).toLowerCase() + ' ' : ''}${c.hex}`).join(', ')}.`);
    so.push(`Space: ${te(g('composition.layout')) || 'centered composition'} on a ${te(g('technical_specs.background')) === 'transparent background' ? 'clean neutral backdrop' : (te(g('technical_specs.background')) || 'clean backdrop')}, generous breathing room.`);
    so.push(`Motion: the elements glide in and assemble smoothly, a gentle settle${includeText ? `, then the text "${text}" fades in` : ''}; ends on a still, centered final frame of the logo.`);
    if (neg.length) so.push(`Avoid: ${neg.join(', ')}.`);

    return { gemini_zh: zh.join('\n'), gemini_en: en.join(' '), sora_en: so.join(' ') };
  }

  /* =========================================================
   * ⚙️ 顯示與操作設定
   * ========================================================= */
  const SET_ROWS = [
    { k: 'fullscreen', ico: '⛶', opts: ['on', 'off'] },
    { k: 'sound', ico: '🔊', opts: ['on', 'off'] },
    { k: 'device', ico: '📱', opts: ['auto', 'mobile', 'tablet', 'desktop'] },
    { k: 'orient', ico: '🔄', opts: ['auto', 'portrait', 'landscape'] },
    { k: 'lang', ico: '🌐', opts: ['zh', 'en'] },
    { k: 'font', ico: '🔠', opts: ['small', 'normal', 'large'] },
    { k: 'theme', ico: '🎨', opts: ['system', 'light', 'dark'] }
  ];
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  function curSetting(k) {
    if (k === 'fullscreen') return fsEl() ? 'on' : 'off';
    if (k === 'sound') return settings.sound ? 'on' : 'off';
    return settings[k];
  }
  function renderSettings() {
    const body = $('#settingsBody');
    body.replaceChildren(...SET_ROWS.map((r, i) => h('div', { class: 'set-row' },
      h('div', { class: 'set-lab' }, h('span', { class: 'num' }, i + 1), h('span', { 'aria-hidden': 'true' }, r.ico), t('set.' + r.k)),
      h('div', { class: 'seg', role: 'radiogroup', 'aria-label': t('set.' + r.k) }, r.opts.map(o => h('button', {
        type: 'button', role: 'radio', class: curSetting(r.k) === o ? 'on' : '', 'aria-checked': curSetting(r.k) === o ? 'true' : 'false',
        onclick: () => changeSetting(r.k, o)
      }, t('set.' + o)))))));
  }
  async function changeSetting(k, v) {
    if (k === 'fullscreen') {
      try {
        const de = document.documentElement;
        if (v === 'on' && !fsEl()) await (de.requestFullscreen ? de.requestFullscreen() : de.webkitRequestFullscreen());
        else if (v === 'off' && fsEl()) await (document.exitFullscreen ? document.exitFullscreen() : document.webkitExitFullscreen());
      } catch (e) { toast(t('notSupported'), 'err'); }
      sfx('toggle'); setTimeout(renderSettings, 150); return;
    }
    if (k === 'sound') settings.sound = v === 'on';
    else settings[k] = v;
    writeLS(LS_SET, settings);
    applySettings();
    renderSettings();
    sfx('toggle');
    if (k === 'lang') { applyI18n(); renderAll(); }
  }

  const sysDark = window.matchMedia('(prefers-color-scheme: dark)');
  function applyTheme() {
    const de = document.documentElement;
    de.dataset.theme = settings.theme;
    de.classList.toggle('sys-dark', settings.theme === 'system' && sysDark.matches);
    const dark = settings.theme === 'dark' || (settings.theme === 'system' && sysDark.matches);
    $$('meta[name="theme-color"]').forEach(m => { m.removeAttribute('media'); m.content = dark ? '#1D1A21' : '#E0246C'; });
  }
  sysDark.addEventListener && sysDark.addEventListener('change', applyTheme);

  const FRAME = { mobile: { portrait: 420, landscape: 860 }, tablet: { portrait: 820, landscape: 1180 } };
  function applyLayout() {
    /* 以 CSS 視窗寬度判斷（不受內容溢出影響） */
    const mq = q => window.matchMedia(q).matches;
    const w = document.documentElement.clientWidth || window.innerWidth;
    let dev = settings.device, ori = settings.orient;
    if (dev === 'auto') dev = mq('(max-width: 639.98px)') ? 'mobile' : mq('(max-width: 1023.98px)') ? 'tablet' : 'desktop';
    if (ori === 'auto') ori = mq('(orientation: portrait)') ? 'portrait' : 'landscape';
    const b = document.body;
    b.dataset.dev = dev; b.dataset.ori = ori;
    let frame = 0;
    if (settings.device !== 'auto' && FRAME[dev]) frame = FRAME[dev][ori];
    const framed = frame && frame < w - 24;
    b.classList.toggle('framed', !!framed);
    b.style.setProperty('--frame-w', framed ? frame + 'px' : '100%');
    const effW = framed ? frame : (mq('(min-width: 1200px)') ? 1200 : 0);
    b.dataset.pv = dev === 'desktop' && ori === 'landscape' && effW >= 1200 ? 'dock' : 'float';
    if (fsEl() && settings.orient !== 'auto' && screen.orientation && screen.orientation.lock) screen.orientation.lock(settings.orient === 'portrait' ? 'portrait' : 'landscape').catch(() => {});
    if (b.dataset.pv === 'dock') b.classList.remove('pv-open');
  }
  function applySettings() {
    document.documentElement.dataset.font = settings.font;
    document.documentElement.lang = settings.lang === 'en' ? 'en' : 'zh-Hant-TW';
    applyTheme();
    applyLayout();
  }
  function applyI18n() {
    $$('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    $$('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); el.setAttribute('aria-label', t(el.dataset.i18nTitle)); });
    document.title = t('appTitle');
    renderSettings();
  }

  function openSettings() {
    renderSettings();
    $('#scrim').hidden = false; $('#settings').hidden = false;
    sfx('click');
    setTimeout(() => { const b = $('#settings .seg button.on'); if (b) b.focus(); }, 50);
  }
  function closeSettings() { $('#scrim').hidden = true; $('#settings').hidden = true; $('#btnSettings').focus(); }
  function togglePreview(force) {
    const on = force != null ? force : !document.body.classList.contains('pv-open');
    document.body.classList.toggle('pv-open', on);
    if (on) renderPreview();
    sfx('click');
  }

  /* =========================================================
   * 事件綁定
   * ========================================================= */
  function bind() {
    const fi = $('#fileInput');
    $('#btnUpload').addEventListener('click', () => { sfx('click'); fi.click(); });
    fi.addEventListener('change', () => { readFile(fi.files[0]); fi.value = ''; });
    $('#btnSave').addEventListener('click', downloadJSON);
    $('#btnSample').addEventListener('click', async () => {
      if (state.dirty && !(await confirmBox(t('confirmReplace')))) return;
      loadData(clone(SAMPLE), 'sample.json', true); toast(t('loadedSample'), 'ok');
    });
    $('#btnBlank').addEventListener('click', async () => {
      if (state.dirty && !(await confirmBox(t('confirmReplace')))) return;
      const b = clone(BLANK); b.meta.created_at = new Date().toISOString().slice(0, 10);
      state.section = 'meta';
      loadData(b, 'logo-prompt.json', true); toast(t('loadedBlank'), 'ok');
    });
    $('#btnSettings').addEventListener('click', openSettings);
    $('#btnSettingsClose').addEventListener('click', closeSettings);
    $('#scrim').addEventListener('click', closeSettings);
    $('#btnPreview').addEventListener('click', () => togglePreview());
    $('#btnPreviewClose').addEventListener('click', () => togglePreview(false));
    $$('.bottombar button').forEach(b => b.addEventListener('click', () => {
      const a = b.dataset.act;
      if (a === 'upload') { sfx('click'); fi.click(); } else if (a === 'save') downloadJSON(); else if (a === 'preview') togglePreview(); else openSettings();
    }));
    $$('[data-ptab]').forEach(b => b.addEventListener('click', () => {
      $$('[data-ptab]').forEach(x => x.classList.toggle('on', x === b));
      $('#pvSummary').hidden = b.dataset.ptab !== 'summary';
      $('#pvJson').hidden = b.dataset.ptab !== 'json';
      sfx('click');
      renderPreview();
    }));
    $('#btnCopyJson').addEventListener('click', () => copyText($('#rawJson').value));
    $('#btnApplyJson').addEventListener('click', () => {
      try {
        const obj = JSON.parse($('#rawJson').value);
        if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw new Error('object expected');
        state.data = fillMissing(obj, BLANK); state.dirty = true; persist(); renderNav(); renderSection(); renderPreview();
        toast(t('applied'), 'ok');
      } catch (e) { toast(t('invalidJson') + '：' + e.message, 'err'); }
    });

    /* 拖放上傳 */
    let dragDepth = 0;
    const hasFile = e => e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files');
    window.addEventListener('dragenter', e => { if (!hasFile(e)) return; dragDepth++; $('#dropzone').hidden = false; });
    window.addEventListener('dragleave', e => { if (!hasFile(e)) return; dragDepth = Math.max(0, dragDepth - 1); if (!dragDepth) $('#dropzone').hidden = true; });
    window.addEventListener('dragover', e => { if (hasFile(e)) e.preventDefault(); });
    window.addEventListener('drop', e => {
      if (!hasFile(e)) return;
      e.preventDefault(); dragDepth = 0; $('#dropzone').hidden = true;
      readFile(e.dataTransfer.files[0]);
    });

    /* 鍵盤快捷鍵 */
    document.addEventListener('keydown', e => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); downloadJSON(); }
      else if (mod && e.key.toLowerCase() === 'o') { e.preventDefault(); fi.click(); }
      else if (e.key === 'Escape') {
        if (!$('#settings').hidden) closeSettings();
        else if (document.body.classList.contains('pv-open')) togglePreview(false);
      }
    });

    /* 全螢幕狀態同步 */
    ['fullscreenchange', 'webkitfullscreenchange'].forEach(ev => document.addEventListener(ev, () => { renderSettings(); applyLayout(); }));

    /* 離開前提醒未儲存 */
    window.addEventListener('beforeunload', e => { if (state.dirty) { e.preventDefault(); e.returnValue = ''; } });

    /* PWA 安裝按鈕 */
    let deferred = null;
    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; $('#btnInstall').hidden = false; });
    $('#btnInstall').addEventListener('click', async () => {
      if (!deferred) return;
      deferred.prompt(); await deferred.userChoice; deferred = null; $('#btnInstall').hidden = true;
    });
    window.addEventListener('appinstalled', () => { $('#btnInstall').hidden = true; });
  }

  /* Service Worker（僅 http/https） */
  function registerSW() {
    if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').then(reg => {
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing;
          nw && nw.addEventListener('statechange', () => {
            if (nw.state === 'installed') toast(navigator.serviceWorker.controller ? t('updated') : t('offline'));
          });
        });
      }).catch(() => {});
    });
  }

  /* =========================================================
   * 啟動
   * ========================================================= */
  function init() {
    applySettings();
    applyI18n();
    bind();
    const saved = readLS(LS_DATA);
    const wantSample = new URLSearchParams(location.search).has('sample');
    if (saved && saved.data && typeof saved.data === 'object' && !wantSample) {
      state.data = fillMissing(saved.data, BLANK);
      state.fileName = saved.fileName || 'logo-prompt.json';
      state.dirty = !!saved.dirty;
      if (saved.section && SECTIONS.some(s => s.id === saved.section)) state.section = saved.section;
    } else {
      state.data = clone(SAMPLE);
      state.fileName = 'sample.json';
    }
    renderAll();
    registerSW();
  }
  init();

  /* 供除錯／測試使用 */
  window.LogoEditor = { state, settings, generatePrompts, loadData };
})();
