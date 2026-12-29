(function () {
  'use strict';
  var SB_URL = 'https://xofkwbtzojotwsqnzzuu.supabase.co';
  var SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhvZmt3YnR6b2pvdHdzcW56enV1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk1Mzg0NDMsImV4cCI6MjEwNTExNDQ0M30.NA5Hyz9O-5q6tKLElbxhaXugohUOZCOnk-oUQaRbnMw';
  var EMAIL_DOMAIN = '@kkalkkeun.local';
  var sb = window.supabase.createClient(SB_URL, SB_KEY);

  var S = { user: null, profile: null, cats: [], groups: [], brands: [], models: [], posts: [], manuals: [], tools: [], codes: [], loaded: false };
  var F = { cat: null, group: null, brand: 'all', tcat: 'all', titem: 'all', tool: 'all', ecap: 60 };

  /* ---------- 유틸 ---------- */
  function $(s) { return document.querySelector(s); }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function safeUrl(u) { return typeof u === 'string' && (/^https:\/\//.test(u) || /^\/guide\/[\w\/.-]+$/.test(u)) ? u : null; }
  function toast(m) { var t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('on'); }, 2200); }
  function date(d) { if (!d) return ''; var x = new Date(d); return (x.getMonth() + 1) + '.' + x.getDate(); }
  function fullDate(d) { if (!d) return ''; var x = new Date(d); return x.getFullYear() + '.' + (x.getMonth() + 1) + '.' + x.getDate(); }
  function norm(s) { return String(s || '').toLowerCase().replace(/\s+/g, ''); }
  function has(hay, q) { return norm(hay).indexOf(norm(q)) > -1; }
  var CAT = { ac: '에어컨', washer: '세탁기', dryer: '건조기', other: '기타' };
  var SVGNS = 'http://www.w3.org/2000/svg';
  function svgEl(t, a) { var e = document.createElementNS(SVGNS, t); for (var k in a) e.setAttribute(k, a[k]); return e; }
  // 사진 위 표시(동그라미·화살표·글자)를 SVG로 그리기. 좌표는 원본 사진 픽셀 기준
  function drawMarks(svg, marks, w, h) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    if (!w || !h) { svg.style.display = 'none'; return; }
    svg.style.display = ''; svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h); svg.setAttribute('preserveAspectRatio', 'none');
    var sw = Math.max(w, h) * 0.007;
    (marks || []).forEach(function (m) {
      var c = m.c || '#E5322D';
      if (m.t === 'circle') {
        svg.append(svgEl('ellipse', { cx: m.x, cy: m.y, rx: Math.max(m.rx, sw * 2), ry: Math.max(m.ry, sw * 2), fill: 'none', stroke: 'rgba(0,0,0,.35)', 'stroke-width': sw * 1.9 }));
        svg.append(svgEl('ellipse', { cx: m.x, cy: m.y, rx: Math.max(m.rx, sw * 2), ry: Math.max(m.ry, sw * 2), fill: 'none', stroke: c, 'stroke-width': sw }));
      } else if (m.t === 'arrow') {
        var dx = m.x2 - m.x1, dy = m.y2 - m.y1, L = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / L, uy = dy / L, hl = Math.min(L * 0.45, sw * 5), hw = hl * 0.6;
        var bx = m.x2 - ux * hl, by = m.y2 - uy * hl;
        var pts = [m.x2 + ',' + m.y2, (bx - uy * hw) + ',' + (by + ux * hw), (bx + uy * hw) + ',' + (by - ux * hw)].join(' ');
        svg.append(svgEl('line', { x1: m.x1, y1: m.y1, x2: bx, y2: by, stroke: 'rgba(0,0,0,.35)', 'stroke-width': sw * 1.9, 'stroke-linecap': 'round' }));
        svg.append(svgEl('polygon', { points: pts, fill: 'rgba(0,0,0,.35)', stroke: 'rgba(0,0,0,.35)', 'stroke-width': sw * 0.9, 'stroke-linejoin': 'round' }));
        svg.append(svgEl('line', { x1: m.x1, y1: m.y1, x2: bx, y2: by, stroke: c, 'stroke-width': sw, 'stroke-linecap': 'round' }));
        svg.append(svgEl('polygon', { points: pts, fill: c }));
      } else if (m.t === 'text') {
        var t = svgEl('text', { x: m.x, y: m.y, fill: c, stroke: '#000', 'stroke-width': sw * 0.9, 'paint-order': 'stroke', 'font-size': sw * 6.5, 'font-weight': 800, 'text-anchor': 'middle', 'dominant-baseline': 'middle', 'font-family': 'Pretendard, sans-serif' });
        t.textContent = m.s || ''; svg.append(t);
      }
    });
  }
  function markedImg(url, alt, marks, size) {
    var mk = el('span', 'mk'); var i = el('img'); i.loading = 'lazy'; i.src = url; i.alt = alt || ''; var sv = svgEl('svg', { 'aria-hidden': 'true' }); mk.append(i, sv);
    function paint(w, h) { drawMarks(sv, marks, w, h); }
    if (marks && marks.length) { if (size && size[0]) paint(size[0], size[1]); else i.addEventListener('load', function () { paint(i.naturalWidth, i.naturalHeight); }); }
    else sv.style.display = 'none';
    mk._paint = paint; return mk;
  }
  function zoomable(url, alt, marks, size) {
    var b = el('button'); b.type = 'button'; b.setAttribute('aria-label', '사진 크게 보기');
    b.append(markedImg(url, alt, marks, size));
    b.onclick = function () {
      var li = $('#lbimg'), ls = $('#lbsvg'); li.src = url; li.alt = alt || '';
      if (marks && marks.length) { var p = function () { drawMarks(ls, marks, (size && size[0]) || li.naturalWidth, (size && size[1]) || li.naturalHeight); }; if (li.complete && li.naturalWidth) p(); else li.onload = p; }
      else drawMarks(ls, [], 0, 0);
      openOv('#lb');
    };
    return b;
  }
  /* 오버레이(사진 확대·모달): 폰 뒤로가기로 닫기 */
  var OVS = ['#lb', '#ledModal', '#modal', '#pwModal', '#toolModal', '#annot'];
  function openOv(sel, sub) { var m = $(sel); var was = !m.hidden; m.hidden = false; if (!was || sub) history.pushState({ ov: sel, sub: sub || null }, ''); }
  function closeOv(sel, how) {
    var m = $(sel); if (m.hidden) return; m.hidden = true;
    if (sel === '#lb') $('#lbimg').src = ''; if (sel === '#ledModal') blinkTok++;
    if (how === 'pop') return;
    var st = history.state; if (st && st.ov === sel) { if (how === 'keep') history.replaceState(null, ''); else { var n = st.sub ? 2 : 1; history.go(-n); } }
  }
  window.addEventListener('popstate', function () {
    var lm = $('#ledModal');
    if (!lm.hidden && F.ledView === 'table' && history.state && history.state.ov === '#ledModal') { ledList(true); return; }
    var open = OVS.filter(function (x) { return !$(x).hidden; })[0];
    if (open) closeOv(open, 'pop');
  });
  $('#lb').onclick = function () { closeOv('#lb'); };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { OVS.forEach(function (x) { closeOv(x); }); $('#meMenu').hidden = true; } });

  /* ---------- 인증 ---------- */
  async function init() {
    var r = await sb.auth.getSession();
    if (r.data.session) await enter(r.data.session.user); else showLogin();
  }
  function showLogin() { $('#boot').hidden = true; $('#app').hidden = true; $('#login').hidden = false; $('#uid').focus(); }
  $('#loginForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    var id = $('#uid').value.trim(), pw = $('#upw').value;
    var btn = $('#loginBtn'); btn.disabled = true; $('#loginErr').textContent = '';
    var email = id.indexOf('@') > -1 ? id : id + EMAIL_DOMAIN;
    var r = await sb.auth.signInWithPassword({ email: email, password: pw });
    btn.disabled = false;
    if (r.error) { $('#loginErr').textContent = '아이디 또는 비밀번호가 맞지 않아요.'; return; }
    $('#upw').value = '';
    await enter(r.data.user);
  });
  $('#pwBtn').onclick = function () { $('#meMenu').hidden = true; $('#pwForm').reset(); $('#pwMsg').textContent = ''; $('#pwMsg').className = 'err'; openOv('#pwModal'); setTimeout(function () { $('#pw1').focus(); }, 50); };
  $('#pwCancel').onclick = function () { closeOv('#pwModal'); };
  $('#pwModal').addEventListener('click', function (e) { if (e.target === this) closeOv('#pwModal'); });
  $('#pwForm').addEventListener('submit', async function (e) {
    e.preventDefault(); var a = $('#pw1').value, b = $('#pw2').value, msg = $('#pwMsg'); msg.className = 'err';
    if (a.length < 6) { msg.textContent = '6자 이상으로 정해 주세요.'; return; }
    if (a !== b) { msg.textContent = '두 칸의 비밀번호가 달라요.'; return; }
    $('#pwSave').disabled = true;
    var r = await sb.auth.updateUser({ password: a });
    $('#pwSave').disabled = false;
    if (r.error) { msg.textContent = /same|different/i.test(r.error.message) ? '지금 비밀번호와 다르게 정해 주세요.' : '바꾸지 못했어요: ' + r.error.message; return; }
    this.reset(); closeOv('#pwModal'); toast('비밀번호를 바꿨어요. 다음 로그인부터 새 비밀번호를 쓰세요.');
  });
  $('#logout').onclick = async function () { await sb.auth.signOut(); location.hash = ''; location.reload(); };
  $('#meBtn').onclick = function (e) { e.stopPropagation(); var m = $('#meMenu'); m.hidden = !m.hidden; this.setAttribute('aria-expanded', String(!m.hidden)); };
  document.addEventListener('click', function () { $('#meMenu').hidden = true; });

  async function enter(user) {
    S.user = user;
    var p = await sb.from('profiles').select('display_name,role,is_admin,courses,perms').eq('id', user.id).maybeSingle();
    S.profile = p.data || { display_name: (user.email || '').split('@')[0], role: 'employee', is_admin: false };
    var name = S.profile.display_name || '기사';
    $('#meName').textContent = name; $('#meInit').textContent = name.slice(0, 1);
    $('#hello').textContent = name + '님, 오늘도 안전하게 작업하세요';
    $('#adminLink').hidden = !S.profile.is_admin; $('#adminNav').hidden = !S.profile.is_admin;
    $('#login').hidden = true; $('#boot').hidden = true; $('#app').hidden = false;
    renderHomeSkeleton();
    route();
    await loadAll();
    route();
  }

  /* ---------- 데이터 ---------- */
  async function loadAll() {
    var res = await Promise.all([
      sb.from('categories').select('id,name,icon_key,description,sort_order').order('sort_order'),
      sb.from('groups').select('id,category_id,name,description,sort_order').order('sort_order'),
      sb.from('brands').select('id,group_id,name,sort_order').order('sort_order'),
      sb.from('models').select('id,brand_id,name,spec,video_note,disassembly_video_url,assembly_video_url,updated_at,thumb:steps->0->images->0').order('created_at'),
      sb.from('board_posts').select('id,board_type,manufacturer,item,model,issue,title,content,author_id,author_name,created_at,product_category,image_urls').order('created_at', { ascending: false }).limit(500),
      sb.from('manuals').select('id,title,content,sort_order,updated_at,audience').order('sort_order'),
      sb.from('required_tools').select('id,category,name,spec,note,shop,links,parts,sort_order').order('sort_order'),
      fetchCodes(),
      sb.from('led_guides').select('id,manufacturer,device_type,title,leds,rows,note,source,sort_order,image').order('sort_order'),
      sb.from('tool_checks').select('tool_id'),
      sb.from('checklists').select('id,device,audience')
    ]);
    var keys = ['cats', 'groups', 'brands', 'models', 'posts', 'manuals', 'tools', 'codes', 'leds', 'checkRows', 'clLists'];
    var failed = 0;
    res.forEach(function (r, i) { if (r.error) { failed++; S[keys[i]] = []; } else S[keys[i]] = r.data || []; });
    if (failed) toast('일부 자료를 못 불러왔어요. 새로고침해 주세요.');
    S.checks = {}; (S.checkRows || []).forEach(function (r) { S.checks[r.tool_id] = true; });
    applyPermFilter();
    S.loaded = true;
    if (!F.cat && S.cats.length) F.cat = S.cats[0].id;
    renderCounts(); renderHome(); setupErrorSelects();
  }
  // 서버가 한 번에 1000줄까지만 주므로 나눠서 받기
  async function fetchCodes() {
    var all = [], step = 1000;
    for (var from = 0; from < 50000; from += step) {
      var r = await sb.from('error_codes').select('id,manufacturer,device_type,code,cause,solution,sort_order,category,product_types,tech_tip').order('sort_order').order('id').range(from, from + step - 1);
      if (r.error) return { data: all, error: r.error };
      all = all.concat(r.data || []); if (!r.data || r.data.length < step) break;
    }
    return { data: all, error: null };
  }
  function brandOf(m) { return S.brands.find(function (b) { return b.id === m.brand_id; }) || {}; }
  function groupOf(b) { return S.groups.find(function (g) { return g.id === b.group_id; }) || {}; }
  function catOf(g) { return S.cats.find(function (c) { return c.id === g.category_id; }) || {}; }

  /* ---------- 라우팅 ---------- */
  function route() {
    var h = (location.hash || '#home').slice(1) || 'home';
    var key = h, arg = null, m = h.match(/^(model|post|manual)-(.+)$/) || h.match(/^(errors|mot|edit)\/(.+)$/);
    if (m) { key = m[1]; arg = m[2]; }
    if ((key === 'admin' || key === 'edit') && !(S.profile && S.profile.is_admin)) key = 'home';
    if (S.loaded && !canView(key)) { key = 'home'; arg = null; }
    document.querySelectorAll('.view').forEach(function (v) { v.classList.remove('on'); });
    var sec = document.getElementById('v-' + key) || document.getElementById('v-home');
    sec.classList.add('on');
    var nav = { model: 'models', post: 'tips', manual: 'manuals', mot: 'manuals', edit: 'models', checklist: 'checklist', exam: 'exam', search: '' }[key]; if (nav === undefined) nav = key;
    document.querySelectorAll('[data-v]').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-v') === nav); });
    if (!S.loaded && key !== 'home' && key !== 'admin' && key !== 'checklist' && key !== 'exam') { var box = sec.querySelector('.detail,.models,.posts,.mans,.result'); if (box) { box.textContent = ''; box.append(el('div', 'loading', '불러오는 중…')); } }
    else {
      if (key === 'home') renderHome();
      if (key === 'models') renderModels();
      if (key === 'model') renderModel(arg);
      if (key === 'tips') renderTips();
      if (key === 'post') renderPost(arg);
      if (key === 'manuals') renderManuals();
      if (key === 'tools') renderTools();
      if (key === 'mot') renderMot(arg);
      if (key === 'manual') renderManual(arg);
      if (key === 'admin') loadAccounts();
      if (key === 'checklist') renderChecklist();
      if (key === 'exam') renderExam();
      if (key === 'edit') renderEditor(arg);
      if (key === 'errors') renderErrors(arg ? decodeURIComponent(arg) : null);
    }
    if (key !== 'edit') window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);

  /* ---------- 홈 ---------- */
  var ICON = {
    models: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/></svg>',
    tips: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/></svg>',
    manuals: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h11a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3z"/><path d="M8 8h6M8 12h6"/></svg>',
    tools: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9h18v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M8 9V6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v3M3 13h18"/></svg>',
    errors: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.5"/></svg>'
  };
  function counts() { return { models: S.models.length, posts: S.posts.length, manuals: S.manuals.length + myMotParts().length, tools: S.tools.length, codes: S.codes.length }; }
  function renderCounts() {
    var c = counts();
    document.querySelectorAll('[data-count]').forEach(function (n) { n.textContent = S.loaded ? c[n.getAttribute('data-count')] : ''; });
  }
  function renderHomeSkeleton() { renderHome(); }
  function renderHome() {
    var c = counts(), s = $('#stats'); s.textContent = '';
    [['models', '모델', c.models], ['tips', 'AS 사례', c.posts], ['errors', '에러코드', c.codes], ['tools', '공구', c.tools]].filter(function (p) { return !S.loaded || canView(p[0]); }).forEach(function (p) {
      var a = el('a'); a.href = '#' + p[0]; a.append(el('b', null, S.loaded ? String(p[2]) : '·'), el('span', null, p[1])); s.append(a);
    });
    var m = $('#mods'); m.textContent = '';
    [['models', '분해조립', '형태·제조사별 단계 사진 가이드와 주의사항', c.models + '개 모델'],
     ['tips', 'AS·작업 팁', '현장 고장 사례, 원인과 조치', c.posts + '개 사례'],
     ['manuals', '작업매뉴얼', '공통 작업·안전·응대 기준', c.manuals + '개 매뉴얼'],
     ['errors', '에러코드 검색', '코드나 증상으로 원인·조치 찾기', c.codes + '개 코드'],
     ['tools', '공구 구매리스트', '공구·장비 가격과 구매처, 구매 체크', c.tools + '개 공구']].filter(function (x) { return !S.loaded || canView(x[0]); }).forEach(function (x) {
      var a = el('a', 'mod'); a.href = '#' + x[0]; var ic = el('div', 'ic'); ic.innerHTML = ICON[x[0]];
      a.append(ic, el('h3', null, x[1]), el('p', null, x[2]), el('span', 'go', (S.loaded ? x[3] : '불러오는 중') + ' →')); m.append(a);
    });
    var f = $('#feedTips'); f.textContent = '';
    if (!S.loaded) { f.append(el('li', 'hint', '불러오는 중…')); return; }
    if (!S.posts.length) { f.append(el('li', 'hint', '아직 올라온 사례가 없어요.')); return; }
    S.posts.slice(0, 5).forEach(function (p) {
      var li = el('li'), a = el('a'); a.href = '#post-' + p.id;
      a.append(p.board_type === 'tip' ? el('span', 'tag tip', '작업 팁') : el('span', 'tag ' + (p.product_category || 'other'), CAT[p.product_category] || '기타'), el('span', 't', p.title), el('time', null, date(p.created_at))); li.append(a); f.append(li);
    });
  }
  function catTag(p) {
    var f = document.createDocumentFragment(), k = p.product_category || 'other';
    if (p.board_type === 'tip') f.append(el('span', 'tag tip', '작업 팁'));
    f.append(el('span', 'tag ' + k, CAT[p.product_category] || '기타')); return f;
  }
  $('#quickCode').addEventListener('submit', function (e) { e.preventDefault(); $('#ecode').value = $('#qc').value; F.ekeep = true; location.hash = 'errors/' + encodeURIComponent('전체'); });

  /* ---------- 분해조립 ---------- */
  function chip(label, on, fn, n) { var b = el('button', 'chip', label); b.type = 'button'; b.setAttribute('aria-pressed', on ? 'true' : 'false'); if (n != null) b.append(el('span', 'n', String(n))); b.onclick = fn; return b; }
  function modelsIn(filter) { return S.models.filter(function (m) { var b = brandOf(m), g = groupOf(b), c = catOf(g); return filter(m, b, g, c); }); }
  function renderModels() {
    $('#newGuide').hidden = !(S.profile && S.profile.is_admin);
    var fc = $('#fCat'), fg = $('#fGroup'), fb = $('#fBrand'), l = $('#mlist');
    fc.textContent = ''; fg.textContent = ''; fb.textContent = ''; l.textContent = '';
    S.cats.forEach(function (c) {
      var n = modelsIn(function (m, b, g, cc) { return cc.id === c.id; }).length;
      fc.append(chip(c.name, F.cat === c.id, function () { F.cat = c.id; F.group = null; F.brand = 'all'; renderModels(); }, n));
    });
    var groups = S.groups.filter(function (g) { return g.category_id === F.cat; });
    fg.append(chip('전체', !F.group, function () { F.group = null; F.brand = 'all'; renderModels(); }));
    groups.forEach(function (g) {
      var n = modelsIn(function (m, b, gg) { return gg.id === g.id; }).length;
      fg.append(chip(g.name, F.group === g.id, function () { F.group = g.id; F.brand = 'all'; renderModels(); }, n));
    });
    var cat = S.cats.find(function (c) { return c.id === F.cat; }) || {};
    var grp = S.groups.find(function (g) { return g.id === F.group; });
    $('#groupDesc').textContent = (grp && grp.description) || cat.description || '';
    var rows = modelsIn(function (m, b, g, c) { return c.id === F.cat && (!F.group || g.id === F.group); });
    var brandNames = []; rows.forEach(function (m) { var n = brandOf(m).name; if (n && brandNames.indexOf(n) < 0) brandNames.push(n); });
    if (brandNames.length > 1) {
      fb.append(chip('제조사 전체', F.brand === 'all', function () { F.brand = 'all'; renderModels(); }));
      brandNames.forEach(function (n) { fb.append(chip(n, F.brand === n, function () { F.brand = n; renderModels(); })); });
    }
    if (F.brand !== 'all') rows = rows.filter(function (m) { return brandOf(m).name === F.brand; });
    if (!rows.length) { l.append(el('div', 'empty', '이 분류에는 아직 등록된 모델이 없어요.')); return; }
    rows.forEach(function (m) { l.append(modelCard(m)); });
  }
  function modelCard(m) {
    var b = brandOf(m), g = groupOf(b);
    var a = el('a', 'model'); a.href = '#model-' + m.id;
    var th = el('div', 'thumb'); var tu = safeUrl(m.thumb && typeof m.thumb === 'object' ? m.thumb.u : m.thumb);
    if (tu) { var ti = el('img'); ti.loading = 'lazy'; ti.alt = ''; ti.src = tu; th.append(ti); } else th.innerHTML = ICON.models.replace('width="20" height="20"', 'width="40" height="40"');
    var badge = m.disassembly_video_url || m.assembly_video_url ? '영상' : (m.video_note && /사진/.test(m.video_note) ? '사진 가이드' : null);
    if (badge) th.append(el('span', 'badge', badge));
    var bd = el('div', 'bd'), meta = el('div', 'meta');
    meta.append(el('span', 'tag ac', g.name || ''), el('span', 'tag', b.name || ''));
    bd.append(meta, el('h3', null, m.name));
    if (m.spec) bd.append(el('p', 'spec', m.spec));
    if (m.video_note) bd.append(el('p', 'hint', m.video_note));
    a.append(th, bd); return a;
  }
  function ytEmbed(u) {
    var m = String(u).match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([A-Za-z0-9_-]{6,})/);
    return m ? 'https://www.youtube.com/embed/' + m[1] + '?rel=0&playsinline=1' : null;
  }
  function videoBox(u, label) {
    var v = el('div', 'video'); var safe = safeUrl(u);
    if (!safe) { var d = el('div'); d.append(label, el('span', null, '영상 준비 중')); v.append(d); return v; }
    var emb = ytEmbed(safe);
    if (emb) {
      var f = el('iframe'); f.src = emb; f.title = label; f.loading = 'lazy';
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen';
      f.setAttribute('allowfullscreen', ''); f.referrerPolicy = 'strict-origin-when-cross-origin'; v.append(f);
      var wrap = el('div', 'video-wrap'); wrap.append(v);
      var go = el('a', 'video-out', '▶ 재생이 안 되면 유튜브에서 보기'); go.href = safe; go.target = '_blank'; go.rel = 'noopener'; wrap.append(go);
      return wrap;
    }
    else { var a = el('a', null, label + ' 영상 열기'); a.href = safe; a.target = '_blank'; a.rel = 'noopener'; a.style.color = '#fff'; v.append(a); }
    return v;
  }
  // 글 속 링크를 누를 수 있게
  function linkify(text) {
    var f = document.createDocumentFragment(), str = String(text == null ? '' : text), re = /https?:\/\/[^\s<>"']+/g, last = 0, m;
    while ((m = re.exec(str))) {
      var url = m[0].replace(/[.,)\]]+$/, ''); if (m.index > last) f.append(str.slice(last, m.index));
      var a = el('a', 'tlink', /youtu\.?be/.test(url) ? '▶ 유튜브 영상 보기' : url); a.href = url; a.target = '_blank'; a.rel = 'noopener';
      f.append(a); last = m.index + url.length; re.lastIndex = last;
    }
    if (last < str.length) f.append(str.slice(last));
    return f;
  }
  function list(arr) { var u = el('ul'); (arr || []).forEach(function (x) { var li = el('li'); li.append(linkify(x)); u.append(li); }); return u; }
  async function renderModel(id) {
    var d = $('#mdetail'); d.textContent = ''; d.append(el('div', 'loading', '불러오는 중…'));
    var r = await sb.from('models').select('*').eq('id', id).maybeSingle();
    d.textContent = '';
    var back = el('button', 'back', '← 분해조립 목록'); back.type = 'button'; back.onclick = function () { location.hash = 'models'; };
    if (r.error || !r.data) { d.append(back, el('div', 'empty', '모델을 찾을 수 없어요.')); return; }
    var m = r.data, b = brandOf(m), g = groupOf(b);
    var h = el('div', 'page-h'), hh = el('div'), meta = el('div', 'chips');
    meta.append(el('span', 'tag ac', g.name || ''), el('span', 'tag', b.name || ''));
    hh.append(el('h1', null, m.name), meta); if (m.spec) hh.append(el('p', null, m.spec)); h.append(hh);
    if (S.profile && S.profile.is_admin) { var eb = el('a', 'btn line', '✎ 가이드 편집'); eb.href = '#edit/' + m.id; h.append(eb); }
    d.append(back, h);
    var vids = el('div', 'videos'); vids.append(videoBox(m.disassembly_video_url, '분해'), videoBox(m.assembly_video_url, '조립'));
    if (m.disassembly_video_url || m.assembly_video_url) d.append(vids);
    else if (m.video_note) d.append(el('p', 'hint', m.video_note));
    var two = el('div', 'two');
    if (m.cautions && m.cautions.length) { var w = el('div', 'box-warn'); w.append(el('h3', null, '작업 전 주의사항'), list(m.cautions)); two.append(w); }
    if (m.mistakes && m.mistakes.length) { var t = el('div', 'box-tip'); t.append(el('h3', null, '자주 하는 실수'), list(m.mistakes)); two.append(t); }
    if (two.children.length) d.append(two);
    var steps = Array.isArray(m.steps) ? m.steps : [];
    if (!steps.length) { d.append(el('div', 'empty', '단계별 사진 가이드가 아직 없어요.')); return; }
    var phases = []; steps.forEach(function (s, i) { var p = s.phase || '단계'; if (!phases.some(function (x) { return x.name === p; })) phases.push({ name: p, first: i }); });
    var ph = el('div', 'chips small phases');
    phases.forEach(function (p) { var c = chip(p.name, false, function () { var t = document.getElementById('st-' + p.first); if (t) t.scrollIntoView({ behavior: 'smooth' }); }); ph.append(c); });
    var wrap = el('div', 'steps');
    steps.forEach(function (s, i) {
      var c = el('article', 'step'); c.id = 'st-' + i;
      var hd = el('div', 'hd'); hd.append(el('span', 'no', (i + 1) + '/' + steps.length), el('span', 'ph', s.phase || ''));
      c.append(hd);
      if (s.text) { var tx = el('div', 'tx'); var lines = String(s.text).split('\n'); var fs = el('span', 'first'); fs.append(linkify(lines[0])); tx.append(fs); if (lines.length > 1) tx.append('\n', linkify(lines.slice(1).join('\n'))); c.append(tx); }
      var caps = Array.isArray(s.caps) ? s.caps : [];
      var mks = Array.isArray(s.marks) ? s.marks : [], szs = Array.isArray(s.sizes) ? s.sizes : [];
      var shots = (s.images || []).map(function (u, j) { return { u: safeUrl(typeof u === 'object' && u ? u.u : u), cap: caps[j] || '', mk: mks[j] || null, sz: szs[j] || null }; }).filter(function (x) { return x.u; });
      if (shots.length) {
        var g2 = el('div', 'shots');
        shots.forEach(function (x, j) { var f = el('figure', 'shot'); f.append(zoomable(x.u, m.name + ' ' + (i + 1) + '단계 사진 ' + (j + 1), x.mk, x.sz)); if (x.cap) { var fc = el('figcaption'); fc.append(linkify(x.cap)); f.append(fc); } g2.append(f); });
        c.append(g2);
      }
      wrap.append(c);
    });
    d.append(el('h2', null, '단계별 사진 가이드 · ' + steps.length + '단계'), ph, wrap);
  }

  /* ---------- 가이드 만들기·편집 (관리자) ---------- */
  var ED = null; // 편집 중인 가이드 { id, brand_id, name, spec, cautions, mistakes, steps:[{phase,text,imgs:[{u,cap,mk,w,h}]}], dirty }
  var PHASES = ['모델 소개', '분해', '보양·세척', '조립', '조립 참고·주의사항'];
  window.addEventListener('beforeunload', function (e) { if (ED && ED.dirty) { e.preventDefault(); e.returnValue = ''; } });
  function edDirty() { if (ED) { ED.dirty = true; var b = $('#edSave'); if (b) b.textContent = '저장하기 •'; } }
  async function renderEditor(id) {
    var box = $('#editor');
    if (!ED || ED.key !== id) {
      box.textContent = ''; box.append(el('div', 'loading', '불러오는 중…'));
      if (id === 'new') ED = { key: 'new', id: null, brand_id: '', name: '', spec: '', v1: '', v2: '', cautions: [], mistakes: [], steps: [{ phase: '모델 소개', text: '', imgs: [] }], dirty: false };
      else {
        var r = await sb.from('models').select('*').eq('id', id).maybeSingle();
        if (r.error || !r.data) { box.textContent = ''; box.append(el('div', 'empty', '가이드를 찾을 수 없어요.')); return; }
        var m = r.data;
        ED = { key: id, id: m.id, brand_id: m.brand_id, name: m.name || '', spec: m.spec || '', v1: m.disassembly_video_url || '', v2: m.assembly_video_url || '', cautions: m.cautions || [], mistakes: m.mistakes || [], dirty: false,
          steps: (Array.isArray(m.steps) ? m.steps : []).map(function (st) {
            var caps = st.caps || [], mks = st.marks || [], sz = st.sizes || [];
            return { phase: st.phase || '', text: st.text || '', imgs: (st.images || []).map(function (u, j) { return { u: typeof u === 'object' && u ? u.u : u, cap: caps[j] || '', mk: mks[j] || [], w: (sz[j] || [])[0] || 0, h: (sz[j] || [])[1] || 0 }; }) };
          }) };
        if (!ED.steps.length) ED.steps.push({ phase: '모델 소개', text: '', imgs: [] });
      }
    }
    drawEditor();
  }
  function edBrandSelects(wrap) {
    var b0 = S.brands.find(function (b) { return b.id === ED.brand_id; }), g0 = b0 && S.groups.find(function (g) { return g.id === b0.group_id; });
    var cat = el('select'), grp = el('select'), br = el('select');
    function opts(sel, list, cur, ph) { sel.textContent = ''; var o = el('option', null, ph); o.value = ''; sel.append(o); list.forEach(function (x) { var op = el('option', null, x.name); op.value = x.id; if (x.id === cur) op.selected = true; sel.append(op); }); }
    var cCur = g0 ? g0.category_id : '', gCur = g0 ? g0.id : '';
    function fill() {
      opts(cat, S.cats, cCur, '품목 선택');
      opts(grp, S.groups.filter(function (g) { return g.category_id === cCur; }), gCur, '형태 선택');
      opts(br, S.brands.filter(function (b) { return b.group_id === gCur; }), ED.brand_id, '제조사 선택');
    }
    cat.onchange = function () { cCur = cat.value; gCur = ''; ED.brand_id = ''; fill(); edDirty(); };
    grp.onchange = function () { gCur = grp.value; ED.brand_id = ''; fill(); edDirty(); };
    br.onchange = function () { ED.brand_id = br.value; edDirty(); };
    fill();
    var row = el('div', 'grid3'); [['품목', cat], ['형태', grp], ['제조사', br]].forEach(function (x) { var f = el('div', 'fld'); f.append(el('label', null, x[0]), x[1]); row.append(f); });
    wrap.append(row);
  }
  function fld(label, input) { var f = el('div', 'fld'); f.append(el('label', null, label), input); return f; }
  function drawEditor() {
    var box = $('#editor'); box.textContent = '';
    var back = el('button', 'back', '← 돌아가기'); back.type = 'button';
    back.onclick = function () { if (ED.dirty && !confirm('저장하지 않은 내용이 있어요. 그냥 나갈까요?')) return; var k = ED.id; ED = null; location.hash = k ? 'model-' + k : 'models'; };
    var h = el('div', 'page-h'); var hh = el('div'); hh.append(el('h1', null, ED.id ? '가이드 편집' : '새 가이드 만들기'), el('p', null, '사진 올리고 → 설명 쓰고 → 「표시하기」로 나사 위치를 표시하세요')); h.append(hh);
    box.append(back, h);
    // 기본 정보
    var info = el('div', 'card form'); info.append(el('h2', null, '기본 정보'));
    edBrandSelects(info);
    var nm = el('input'); nm.value = ED.name; nm.placeholder = '예: 무풍 갤러리'; nm.oninput = function () { ED.name = nm.value; edDirty(); };
    var sp = el('input'); sp.value = ED.spec; sp.placeholder = '예: 2구 스탠드 · 2019~2022년형'; sp.oninput = function () { ED.spec = sp.value; edDirty(); };
    info.append(fld('모델 이름', nm), fld('한 줄 설명', sp));
    var v1 = el('input'); v1.type = 'url'; v1.value = ED.v1; v1.placeholder = '유튜브 링크 붙여넣기 (없으면 비워두기)'; v1.oninput = function () { ED.v1 = v1.value; edDirty(); };
    var v2 = el('input'); v2.type = 'url'; v2.value = ED.v2; v2.placeholder = '유튜브 링크 붙여넣기 (없으면 비워두기)'; v2.oninput = function () { ED.v2 = v2.value; edDirty(); };
    var vv = el('div', 'grid2'); vv.append(fld('분해 영상', v1), fld('조립 영상', v2)); info.append(vv);
    info.append(el('p', 'hint', '영상은 유튜브에 「일부 공개」로 올리고 링크만 붙여넣으면 가이드 위쪽에 바로 재생돼요.'));
    var ca = el('textarea'); ca.rows = 3; ca.value = ED.cautions.join('\n'); ca.placeholder = '한 줄에 하나씩'; ca.oninput = function () { ED.cautions = ca.value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean); edDirty(); };
    var mi = el('textarea'); mi.rows = 3; mi.value = ED.mistakes.join('\n'); mi.placeholder = '한 줄에 하나씩'; mi.oninput = function () { ED.mistakes = mi.value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean); edDirty(); };
    var two = el('div', 'grid2'); two.append(fld('작업 전 주의사항', ca), fld('자주 하는 실수', mi)); info.append(two);
    box.append(info);
    // 단계
    var dl = el('datalist'); dl.id = 'edPhases'; PHASES.forEach(function (p) { var o = el('option'); o.value = p; dl.append(o); }); box.append(dl);
    var list = el('div', 'ed-steps');
    ED.steps.forEach(function (st, i) { list.append(edStep(st, i)); });
    box.append(el('h2', null, '단계 · ' + ED.steps.length + '개'), list);
    var add = el('button', 'btn line wide', '+ 단계 추가'); add.type = 'button';
    add.onclick = function () { var last = ED.steps[ED.steps.length - 1]; ED.steps.push({ phase: last ? last.phase : '분해', text: '', imgs: [] }); edDirty(); drawEditor(); var c = document.getElementById('ed-st-' + (ED.steps.length - 1)); if (c) c.scrollIntoView({ behavior: 'smooth' }); };
    box.append(add);
    var bar = el('div', 'ed-bar'); var msg = el('span', 'hint', ED.dirty ? '저장하지 않은 변경이 있어요' : '');
    msg.id = 'edMsg';
    var sv = el('button', 'btn', ED.dirty ? '저장하기 •' : '저장하기'); sv.type = 'button'; sv.id = 'edSave'; sv.onclick = edSave;
    bar.append(msg, sv); box.append(bar);
  }
  function edStep(st, i) {
    var c = el('article', 'card ed-step'); c.id = 'ed-st-' + i;
    var hd = el('div', 'ed-hd'); hd.append(el('b', null, (i + 1) + '단계'));
    var ph = el('input', 'ed-ph'); ph.value = st.phase; ph.setAttribute('list', 'edPhases'); ph.placeholder = '구분 (분해·조립 등)'; ph.oninput = function () { st.phase = ph.value; edDirty(); };
    hd.append(ph);
    function mv(d) { var j = i + d; if (j < 0 || j >= ED.steps.length) return; var t = ED.steps[i]; ED.steps[i] = ED.steps[j]; ED.steps[j] = t; edDirty(); drawEditor(); var x = document.getElementById('ed-st-' + j); if (x) x.scrollIntoView({ block: 'center' }); }
    var up = el('button', 'ib', '↑'); up.type = 'button'; up.title = '위로'; up.onclick = function () { mv(-1); };
    var dn = el('button', 'ib', '↓'); dn.type = 'button'; dn.title = '아래로'; dn.onclick = function () { mv(1); };
    var del = el('button', 'ib danger', '삭제'); del.type = 'button'; del.onclick = function () { if (!confirm((i + 1) + '단계를 지울까요?')) return; ED.steps.splice(i, 1); edDirty(); drawEditor(); };
    hd.append(up, dn, del); c.append(hd);
    var tx = el('textarea'); tx.rows = 3; tx.value = st.text; tx.placeholder = '첫 줄은 굵은 제목으로 보여요.\n예) 하단 커버 분리\n· 나사 4개 풀고 아래로 당기기'; tx.oninput = function () { st.text = tx.value; edDirty(); };
    c.append(tx);
    var g = el('div', 'ed-imgs');
    st.imgs.forEach(function (im, j) {
      var f = el('figure', 'ed-img');
      var pv = markedImg(im.u, '', im.mk, im.w ? [im.w, im.h] : null); var pb = el('button', 'ed-pv'); pb.type = 'button'; pb.append(pv); pb.title = '표시하기';
      pb.onclick = function () { annotate(im, function () { edDirty(); drawEditor(); }); };
      var cap = el('input'); cap.value = im.cap; cap.placeholder = '사진 설명 (선택)'; cap.oninput = function () { im.cap = cap.value; edDirty(); };
      var acts = el('div', 'ed-acts');
      var mk = el('button', 'ib pri', '✎ 표시하기' + (im.mk && im.mk.length ? ' (' + im.mk.length + ')' : '')); mk.type = 'button'; mk.onclick = pb.onclick;
      function mvi(d) { var k = j + d; if (k < 0 || k >= st.imgs.length) return; var t = st.imgs[j]; st.imgs[j] = st.imgs[k]; st.imgs[k] = t; edDirty(); drawEditor(); }
      var l = el('button', 'ib', '←'); l.type = 'button'; l.title = '앞으로'; l.onclick = function () { mvi(-1); };
      var r = el('button', 'ib', '→'); r.type = 'button'; r.title = '뒤로'; r.onclick = function () { mvi(1); };
      var x = el('button', 'ib danger', '빼기'); x.type = 'button'; x.onclick = function () { if (!confirm('이 사진을 이 단계에서 뺄까요?')) return; st.imgs.splice(j, 1); edDirty(); drawEditor(); };
      acts.append(mk, l, r, x);
      f.append(pb, acts, cap); g.append(f);
    });
    var up2 = el('label', 'ed-add'); var fi = el('input'); fi.type = 'file'; fi.accept = 'image/*'; fi.multiple = true; fi.hidden = true;
    up2.append(fi, el('span', null, '＋'), el('small', null, '사진 추가'));
    fi.onchange = function () { edUpload(st, Array.prototype.slice.call(fi.files || [])); fi.value = ''; };
    g.append(up2); c.append(g);
    return c;
  }
  function shrinkGuide(file) {
    return new Promise(function (res, rej) {
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var max = 1600, w = im.naturalWidth, h = im.naturalHeight, k = Math.min(1, max / Math.max(w, h));
        var cw = Math.round(w * k), ch = Math.round(h * k), cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
        cv.getContext('2d').drawImage(im, 0, 0, cw, ch); URL.revokeObjectURL(url);
        cv.toBlob(function (b) { b ? res({ blob: b, w: cw, h: ch }) : rej(new Error('변환 실패')); }, 'image/jpeg', 0.82);
      };
      im.onerror = function () { URL.revokeObjectURL(url); rej(new Error('사진을 읽지 못했어요')); };
      im.src = url;
    });
  }
  async function edUpload(st, files) {
    if (!files.length) return;
    var msg = $('#edMsg'), done = 0, fail = 0, folder = 'guide/u/' + (ED.id || 'new-' + Date.now().toString(36));
    for (var i = 0; i < files.length; i++) {
      if (msg) msg.textContent = '사진 올리는 중… ' + (i + 1) + ' / ' + files.length;
      try {
        var sm = await shrinkGuide(files[i]);
        if (!sm.blob || !sm.blob.size) throw new Error('빈 파일');
        var path = folder + '/' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7) + '.jpg';
        var up = await sb.storage.from('teardown-steps').upload(path, sm.blob, { contentType: 'image/jpeg', cacheControl: '31536000', upsert: false });
        if (up.error) throw up.error;
        var pub = sb.storage.from('teardown-steps').getPublicUrl(path).data.publicUrl;
        st.imgs.push({ u: pub, cap: '', mk: [], w: sm.w, h: sm.h }); done++;
      } catch (e) { fail++; }
    }
    edDirty(); drawEditor();
    var m2 = $('#edMsg'); if (m2) m2.textContent = done + '장 올렸어요' + (fail ? ' · ' + fail + '장 실패' : '') + ' · 저장하기를 눌러야 반영돼요';
  }
  async function edSave() {
    var msg = $('#edMsg'), btn = $('#edSave');
    if (!ED.brand_id) { msg.textContent = '품목·형태·제조사를 골라 주세요.'; window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (!ED.name.trim()) { msg.textContent = '모델 이름을 넣어 주세요.'; window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    var steps = ED.steps.filter(function (st) { return st.text.trim() || st.imgs.length; }).map(function (st) {
      return { phase: st.phase.trim(), text: st.text.trim(), images: st.imgs.map(function (x) { return x.u; }), caps: st.imgs.map(function (x) { return x.cap || ''; }),
        marks: st.imgs.map(function (x) { return x.mk || []; }), sizes: st.imgs.map(function (x) { return [x.w || 0, x.h || 0]; }) };
    });
    var row = { brand_id: ED.brand_id, name: ED.name.trim(), spec: ED.spec.trim() || null, disassembly_video_url: ED.v1.trim() || null, assembly_video_url: ED.v2.trim() || null, cautions: ED.cautions, mistakes: ED.mistakes, steps: steps };
    btn.disabled = true; msg.textContent = '저장 중…';
    var r = ED.id ? await sb.from('models').update(row).eq('id', ED.id).select('id').single() : await sb.from('models').insert(row).select('id').single();
    btn.disabled = false;
    if (r.error) { msg.textContent = '저장하지 못했어요: ' + r.error.message; return; }
    var isNew = !ED.id; ED.id = r.data.id; ED.dirty = false; btn.textContent = '저장하기'; msg.textContent = '저장했어요 · ' + new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
    toast('가이드를 저장했어요');
    var lr = await sb.from('models').select('id,brand_id,name,spec,video_note,disassembly_video_url,assembly_video_url,updated_at,thumb:steps->0->images->0').eq('id', ED.id).single();
    if (lr.data) { var k = S.models.findIndex(function (x) { return x.id === ED.id; }); if (k > -1) S.models[k] = lr.data; else S.models.push(lr.data); renderCounts(); }
    if (isNew) { ED.key = ED.id; history.replaceState(null, '', '#edit/' + ED.id); }
  }
  /* 사진에 표시하기 */
  var AN = { tool: 'circle', color: '#E5322D', marks: [], im: null, done: null, w: 0, h: 0, cur: null };
  function annotate(im, done) {
    AN.im = im; AN.done = done; AN.marks = JSON.parse(JSON.stringify(im.mk || [])); AN.cur = null;
    var img = $('#anImg'); img.onload = function () { AN.w = img.naturalWidth; AN.h = img.naturalHeight; anDraw(); };
    img.src = im.u; if (img.complete && img.naturalWidth) { AN.w = img.naturalWidth; AN.h = img.naturalHeight; }
    anDraw(); openOv('#annot');
  }
  function anDraw() { drawMarks($('#anSvg'), AN.cur ? AN.marks.concat([AN.cur]) : AN.marks, AN.w, AN.h); $('#anSvg').style.display = ''; $('#anSvg').setAttribute('viewBox', '0 0 ' + (AN.w || 1) + ' ' + (AN.h || 1)); }
  function anPt(e) { var r = $('#anSvg').getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * AN.w, y: (e.clientY - r.top) / r.height * AN.h }; }
  (function () {
    var sv = $('#anSvg'), start = null;
    var HINT = { circle: '사진 위를 끌어서 동그라미를 그리세요.', arrow: '화살표 시작점에서 가리킬 곳까지 끌어주세요.', text: '위 칸에 글자를 쓰고, 넣을 곳을 누르세요.' };
    document.querySelectorAll('#annot [data-tool]').forEach(function (b) { b.onclick = function () { AN.tool = b.dataset.tool; document.querySelectorAll('#annot [data-tool]').forEach(function (x) { x.classList.toggle('on', x === b); }); $('#anText').hidden = AN.tool !== 'text'; $('#anHint').textContent = HINT[AN.tool]; if (AN.tool === 'text') $('#anText').focus(); }; });
    document.querySelectorAll('#annot [data-color]').forEach(function (b) { b.onclick = function () { AN.color = b.dataset.color; document.querySelectorAll('#annot [data-color]').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    sv.addEventListener('pointerdown', function (e) {
      if (!AN.w) return; e.preventDefault(); var p = anPt(e);
      if (AN.tool === 'text') { var t = $('#anText').value.trim(); if (!t) { $('#anHint').textContent = '먼저 위 칸에 넣을 글자를 써 주세요.'; $('#anText').focus(); return; } AN.marks.push({ t: 'text', x: p.x, y: p.y, s: t, c: AN.color }); anDraw(); return; }
      start = p; sv.setPointerCapture(e.pointerId);
    });
    sv.addEventListener('pointermove', function (e) {
      if (!start) return; var p = anPt(e);
      AN.cur = AN.tool === 'circle' ? { t: 'circle', x: (start.x + p.x) / 2, y: (start.y + p.y) / 2, rx: Math.abs(p.x - start.x) / 2, ry: Math.abs(p.y - start.y) / 2, c: AN.color } : { t: 'arrow', x1: start.x, y1: start.y, x2: p.x, y2: p.y, c: AN.color };
      anDraw();
    });
    function end(e) {
      if (!start) return; var p = anPt(e), s0 = start; start = null; var min = Math.max(AN.w, AN.h) * 0.02;
      if (AN.tool === 'circle') { var rx = Math.abs(p.x - s0.x) / 2, ry = Math.abs(p.y - s0.y) / 2; if (rx < min && ry < min) { rx = ry = Math.max(AN.w, AN.h) * 0.04; AN.cur = { t: 'circle', x: s0.x, y: s0.y, rx: rx, ry: ry, c: AN.color }; } }
      else { var d = Math.hypot(p.x - s0.x, p.y - s0.y); if (d < min) AN.cur = null; }
      if (AN.cur) AN.marks.push(AN.cur); AN.cur = null; anDraw();
    }
    sv.addEventListener('pointerup', end); sv.addEventListener('pointercancel', function () { start = null; AN.cur = null; anDraw(); });
    $('#anUndo').onclick = function () { AN.marks.pop(); anDraw(); };
    $('#anClear').onclick = function () { if (AN.marks.length && confirm('이 사진의 표시를 전부 지울까요?')) { AN.marks = []; anDraw(); } };
    $('#anCancel').onclick = function () { closeOv('#annot'); };
    $('#anSave').onclick = function () { AN.im.mk = AN.marks; AN.im.w = AN.w; AN.im.h = AN.h; closeOv('#annot'); if (AN.done) AN.done(); };
  })();
  /* ---------- 시험 (빈칸 채우기) ---------- */
  var EX = { dev: null, qs: {}, res: null, mode: 'take', all: null, attempts: null, edit: null };
  var EX_DEV = [['washer_drum', '드럼세탁기'], ['washer_top', '일반세탁기'], ['common', '공통'], ['ac_stand', '스탠드에어컨'], ['ac_wall', '벽걸이에어컨'], ['ac_system', '시스템에어컨'], ['dryer', '건조기']];
  function exDevName(d) { var x = EX_DEV.find(function (v) { return v[0] === d; }); return x ? x[1] : d; }
  function exDevOk(d) { var pr = S.profile || {}; if (pr.is_admin || pr.role !== 'trainee') return true; return clCourseOk(d); }
  async function renderExam() {
    var adm = !!(S.profile && S.profile.is_admin), mode = $('#exMode'); mode.hidden = !adm; mode.textContent = '';
    if (adm) [['take', '시험 보기'], ['manage', '문제 관리'], ['log', '응시 기록']].forEach(function (m) { mode.append(chip(m[1], EX.mode === m[0], function () { EX.mode = m[0]; EX.res = null; EX.edit = null; renderExam(); })); });
    if (!adm) EX.mode = 'take';
    $('#exSub').textContent = EX.mode === 'manage' ? '문제·정답·해설을 고치고 추가해요' : EX.mode === 'log' ? '누가 언제 몇 점 받았는지 봐요' : '빈칸을 채우고 제출하면 바로 채점돼요';
    if (EX.mode === 'manage') return exManage();
    if (EX.mode === 'log') return exLog();
    var tabs = $('#exTabs'), box = $('#exBox'); tabs.textContent = ''; box.textContent = '';
    if (!EX.counts) {
      box.append(el('div', 'loading', '불러오는 중…'));
      var rs = await Promise.all(EX_DEV.filter(function (d) { return exDevOk(d[0]); }).map(function (d) { return sb.rpc('exam_get', { p_device: d[0] }).then(function (r) { return [d[0], r]; }); }));
      EX.counts = {}; rs.forEach(function (x) { if (!x[1].error && x[1].data && x[1].data.length) { EX.qs[x[0]] = x[1].data; EX.counts[x[0]] = x[1].data.length; } });
      box.textContent = '';
    }
    var devs = Object.keys(EX.counts);
    if (!devs.length) { box.append(el('div', 'empty', '아직 볼 수 있는 시험이 없어요.')); return; }
    if (devs.indexOf(EX.dev) < 0) EX.dev = devs[0];
    devs.forEach(function (d) { tabs.append(chip(exDevName(d), EX.dev === d, function () { EX.dev = d; EX.res = null; renderExam(); }, EX.counts[d])); });
    exDraw();
  }
  function exDraw() {
    var box = $('#exBox'); box.textContent = '';
    var qs = EX.qs[EX.dev] || [], res = EX.res, det = {};
    if (res) (res.detail || []).forEach(function (d) { det[d.id] = d; });
    if (res) {
      var sc = el('div', 'card ex-score'); var pct = res.total ? Math.round(res.score / res.total * 100) : 0;
      sc.append(el('b', null, res.score + ' / ' + res.total), el('span', null, pct + '점 · ' + (pct >= 80 ? '합격권이에요 👍' : '틀린 문제 해설을 보고 다시 풀어보세요')));
      var again = el('button', 'btn', '다시 풀기'); again.type = 'button'; again.onclick = function () { EX.res = null; exDraw(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
      sc.append(again); box.append(sc);
    }
    var f = el('form', 'ex-form'); var inputs = {};
    qs.forEach(function (q, i) {
      var card = el('div', 'card ex-q'); var d = det[q.id]; if (d) card.classList.add(d.ok ? 'ok' : 'bad');
      var p = el('p', 'ex-text'); p.append(el('b', 'ex-no', (i + 1) + '.'));
      var parts = String(q.question).split(/_{2,}|\(\s*\)/); inputs[q.id] = [];
      parts.forEach(function (t, k) {
        p.append(t);
        if (k < parts.length - 1) {
          var inp = el('input', 'ex-in'); inp.type = 'text'; inp.autocomplete = 'off'; inp.setAttribute('aria-label', (i + 1) + '번 빈칸 ' + (k + 1));
          if (res) { inp.value = (EX.last && EX.last[q.id] && EX.last[q.id][k]) || ''; inp.disabled = true; }
          inputs[q.id].push(inp); p.append(inp);
        }
      });
      while (inputs[q.id].length < q.blanks) { var ex2 = el('input', 'ex-in'); ex2.type = 'text'; if (res) { ex2.value = (EX.last && EX.last[q.id] && EX.last[q.id][inputs[q.id].length]) || ''; ex2.disabled = true; } inputs[q.id].push(ex2); p.append(' ', ex2); }
      card.append(p);
      if (d) {
        var fb = el('div', 'ex-fb'); fb.append(el('b', null, d.ok ? '✓ 정답' : '✗ 오답'));
        if (!d.ok) fb.append(el('span', null, '정답: ' + (d.answer || []).map(function (a) { return (a || [])[0]; }).join(' / ')));
        if (d.explanation) fb.append(el('small', null, d.explanation));
        card.append(fb);
      }
      f.append(card);
    });
    if (!res) {
      var bar = el('div', 'ed-bar'); var msg = el('span', 'hint', qs.length + '문제'); var sb2 = el('button', 'btn', '제출하고 채점하기'); sb2.type = 'submit'; bar.append(msg, sb2); f.append(bar);
      f.onsubmit = async function (e) {
        e.preventDefault();
        var ans = {}, empty = 0; Object.keys(inputs).forEach(function (id) { ans[id] = inputs[id].map(function (x) { var v = x.value.trim(); if (!v) empty++; return v; }); });
        if (empty && !confirm('빈칸 ' + empty + '개가 비어 있어요. 그래도 제출할까요?')) return;
        sb2.disabled = true; msg.textContent = '채점 중…';
        var r = await sb.rpc('exam_submit', { p_device: EX.dev, p_answers: ans }); sb2.disabled = false;
        if (r.error) { msg.textContent = '채점하지 못했어요: ' + r.error.message; return; }
        EX.last = ans; EX.res = r.data; EX.attempts = null; exDraw(); window.scrollTo({ top: 0, behavior: 'smooth' });
      };
    }
    box.append(f);
  }
  // 관리자: 문제 관리
  function exAnsText(a) { return (a || []).map(function (alts) { return (alts || []).join(' / '); }).join('\n'); }
  function exAnsParse(t) { return t.split('\n').map(function (l) { return l.split('/').map(function (x) { return x.trim(); }).filter(Boolean); }).filter(function (x) { return x.length; }); }
  async function exManage() {
    var tabs = $('#exTabs'), box = $('#exBox'); tabs.textContent = ''; box.textContent = '';
    if (!EX.all) { box.append(el('div', 'loading', '불러오는 중…')); var r = await sb.from('exam_questions').select('*').order('sort_order').order('created_at'); EX.all = r.data || []; box.textContent = ''; }
    if (!EX.mdev) EX.mdev = 'washer_drum';
    EX_DEV.forEach(function (d) { var n = EX.all.filter(function (q) { return q.device === d[0]; }).length; tabs.append(chip(d[1], EX.mdev === d[0], function () { EX.mdev = d[0]; EX.edit = null; exManage(); }, n)); });
    var list = EX.all.filter(function (q) { return q.device === EX.mdev; });
    box.append(el('p', 'hint ex-help', '빈칸은 문제에 ___ (밑줄 3개)로 표시해요. 정답은 빈칸 하나당 한 줄, 같은 뜻 답은 / 로 나눠요. 띄어쓰기·대소문자는 채점할 때 무시돼요.'));
    function form(q, done) {
      var c = el('div', 'card ex-edit'); var f = el('form', 'cl-inline');
      var qt = el('textarea'); qt.rows = 2; qt.value = q.question || ''; qt.placeholder = '예: 아웃튜브 조립 시 ___ 가 씹히지 않도록 주의한다.';
      var at = el('textarea'); at.rows = 2; at.value = exAnsText(q.answers); at.placeholder = '예: 수위호스 / 수위 호스';
      var xt = el('input'); xt.value = q.explanation || ''; xt.placeholder = '해설 (틀렸을 때 보여줘요)';
      var act = el('label', 'cl-sw'); var ac = el('input'); ac.type = 'checkbox'; ac.checked = q.active !== false; act.append(ac, el('span', null, '시험에 출제'));
      [['문제', qt], ['정답', at], ['해설', xt]].forEach(function (x) { var fl = el('div', 'fld'); fl.append(el('label', null, x[0]), x[1]); f.append(fl); }); f.append(act);
      var bar = el('div', 'cl-acts'); var sv = el('button', 'btn', '저장'); sv.type = 'submit'; var cc = el('button', 'btn line', '취소'); cc.type = 'button'; cc.onclick = function () { EX.edit = null; exManage(); }; bar.append(sv, cc);
      if (q.id) { var dl = el('button', 'btn line danger', '삭제'); dl.type = 'button'; dl.onclick = async function () { if (!confirm('이 문제를 지울까요?')) return; var r = await sb.from('exam_questions').delete().eq('id', q.id); if (clErr(r)) return; EX.all = EX.all.filter(function (x) { return x.id !== q.id; }); EX.edit = null; EX.counts = null; exManage(); }; bar.append(dl); }
      f.append(bar);
      f.onsubmit = async function (e) {
        e.preventDefault(); var qq = qt.value.trim(), aa = exAnsParse(at.value);
        var nb = (qq.match(/_{2,}|\(\s*\)/g) || []).length;
        if (!qq || !aa.length) { toast('문제와 정답을 넣어 주세요'); return; }
        if (nb !== aa.length) { toast('빈칸(___)은 ' + nb + '개인데 정답 줄은 ' + aa.length + '줄이에요'); return; }
        var row = { device: EX.mdev, question: qq, answers: aa, explanation: xt.value.trim() || null, active: ac.checked };
        sv.disabled = true;
        var r = q.id ? await sb.from('exam_questions').update(row).eq('id', q.id).select().single() : await sb.from('exam_questions').insert(Object.assign(row, { sort_order: clNext(list) })).select().single();
        sv.disabled = false; if (clErr(r)) return;
        if (q.id) { var k = EX.all.findIndex(function (x) { return x.id === q.id; }); EX.all[k] = r.data; } else EX.all.push(r.data);
        EX.edit = null; EX.counts = null; EX.qs = {}; toast('저장했어요'); exManage();
      };
      c.append(f); return c;
    }
    list.forEach(function (q, i) {
      if (EX.edit === q.id) { box.append(form(q)); return; }
      var c = el('div', 'card ex-mq' + (q.active === false ? ' off' : '')); var top = el('div', 'cl-sh');
      top.append(el('b', 'ex-no', (i + 1) + '.'), el('p', null, q.question));
      var acts = el('div', 'cl-acts'); acts.append(ib('✎', '문제 고치기', function () { EX.edit = q.id; exManage(); }), ib('↑', '위로', function () { clSwap('exam_questions', list, i, -1).then(function () { exManage(); }); }), ib('↓', '아래로', function () { clSwap('exam_questions', list, i, 1).then(function () { exManage(); }); }));
      top.append(acts); c.append(top);
      var an = el('div', 'ex-ans'); an.append(el('span', null, '정답: ' + (q.answers || []).map(function (a) { return a.join(' / '); }).join('  |  '))); if (q.active === false) an.append(el('span', 'tag', '출제 안 함')); c.append(an);
      if (q.explanation) c.append(el('small', 'ex-exp', q.explanation));
      box.append(c);
    });
    if (EX.edit === 'new') box.append(form({}));
    else { var nb = el('button', 'btn line wide', '+ 문제 추가'); nb.type = 'button'; nb.onclick = function () { EX.edit = 'new'; exManage(); }; box.append(nb); }
  }
  // 관리자: 응시 기록
  async function exLog() {
    var tabs = $('#exTabs'), box = $('#exBox'); tabs.textContent = ''; box.textContent = ''; box.append(el('div', 'loading', '불러오는 중…'));
    var r = await sb.from('exam_attempts').select('id,user_id,device,score,total,created_at').order('created_at', { ascending: false }).limit(200);
    await clLoadTrainees(); var who = {}; (CK.trainees || []).forEach(function (a) { who[a.id] = a; }); if (S.user) who[S.user.id] = { display_name: (S.profile && S.profile.display_name) || '관리자', role: 'admin' };
    box.textContent = ''; var rows = r.data || [];
    if (!rows.length) { box.append(el('div', 'empty', '아직 응시 기록이 없어요.')); return; }
    var t = el('div', 'card ex-log'); var tb = el('table', 'ttable'); var th = el('tr'); ['이름', '품목', '점수', '날짜'].forEach(function (x) { th.append(el('th', null, x)); }); tb.append(th);
    rows.forEach(function (a) {
      var w = who[a.user_id], tr = el('tr'), pct = a.total ? Math.round(a.score / a.total * 100) : 0;
      tr.append(el('td', null, w ? (w.display_name || w.login_id) + (w.role && w.role !== 'admin' ? ' · ' + roleLabel(w) : '') : '-'), el('td', null, exDevName(a.device)));
      var sc = el('td'); sc.append(el('b', pct >= 80 ? 'ex-pass' : 'ex-fail', a.score + '/' + a.total + ' (' + pct + '점)')); tr.append(sc);
      tr.append(el('td', null, new Date(a.created_at).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }))); tb.append(tr);
    });
    t.append(tb); box.append(t);
  }
  /* ---------- 교육자 체크리스트 (관리자) ---------- */
  var CK = { lists: [], secs: [], items: [], cur: null, loaded: false, edit: null, prog: {}, view: null, vprog: {}, trainees: null, asks: null };
  var CL_DEV = { washer_drum: '드럼세탁기', washer_top: '일반세탁기', ac_stand: '스탠드에어컨', ac_wall: '벽걸이에어컨', ac_system: '시스템에어컨', common: '공통', other: '기타' };
  function clShort(c) { return (c.title || '').replace(/^교육자 체크리스트\s*-\s*/, '') || CL_DEV[c.device] || '체크리스트'; }
  async function clLoad() {
    var r = await Promise.all([
      sb.from('checklists').select('*').order('sort_order'),
      sb.from('checklist_sections').select('*').order('sort_order'),
      sb.from('checklist_items').select('*').order('sort_order')
    ]);
    var err = r.find(function (x) { return x.error; }); if (err) throw err.error;
    CK.lists = r[0].data || []; CK.secs = r[1].data || []; CK.items = r[2].data || []; CK.loaded = true;
    if (!CK.cur || !CK.lists.some(function (c) { return c.id === CK.cur; })) CK.cur = CK.lists[0] ? CK.lists[0].id : null;
  }
  // 교육생이 볼 수 있는 체크리스트 (과정에 맞는 것만)
  function clCourseOk(dev) {
    if (!(S.profile && S.profile.role === 'trainee')) return true;
    var c = (S.profile && S.profile.courses) || []; if (!c.length) return true;
    if (/^washer/.test(dev)) return c.indexOf('washer') > -1;
    if (/^ac/.test(dev)) return c.indexOf('ac') > -1;
    return true;
  }
  function clLearner() { var pr = S.profile || {}; return !pr.is_admin && (pr.role === 'trainee' || pr.role === 'employee') ? pr.role : null; }
  function myClLists() {
    var who = clLearner(); if (!who) return [];
    return (S.clLists || []).filter(function (c) { return (c.audience || []).indexOf(who) > -1 && (who !== 'trainee' || clCourseOk(c.device)); });
  }
  async function renderChecklist() {
    var box = $('#clBox'), adm = !!(S.profile && S.profile.is_admin);
    if (!adm && !clLearner()) { $('#clTabs').textContent = ''; box.textContent = ''; box.append(el('div', 'empty', '볼 수 있는 체크리스트가 없어요.')); return; }
    if (!CK.loaded) {
      box.textContent = ''; box.append(el('div', 'loading', '불러오는 중…'));
      try {
        await clLoad();
        if (!adm) {
          var who = clLearner(); CK.lists = CK.lists.filter(function (c) { return (c.audience || []).indexOf(who) > -1 && clCourseOk(c.device); });
          if (!CK.lists.some(function (c) { return c.id === CK.cur; })) CK.cur = CK.lists[0] ? CK.lists[0].id : null;
          var pr = await sb.from('checklist_progress').select('item_id,status,learner_note,ask,trainer_note,replied_at').eq('trainee_id', S.user.id); if (pr.error) throw pr.error;
          CK.prog = {}; (pr.data || []).forEach(function (p) { CK.prog[p.item_id] = p; });
        }
      } catch (e) { box.textContent = ''; box.append(el('div', 'empty', '불러오지 못했어요: ' + (e.message || e))); return; }
    }
    if (adm) clDraw(); else clDrawTrainee();
  }
  function clItemsOf(cid) {
    var secs = CK.secs.filter(function (s) { return s.checklist_id === cid; }).sort(function (a, b) { return a.sort_order - b.sort_order; });
    return { secs: secs, items: function (sid) { return CK.items.filter(function (i) { return i.section_id === sid; }).sort(function (a, b) { return a.sort_order - b.sort_order; }); } };
  }
  function clDoneCount(cid, prog) {
    var ids = CK.secs.filter(function (s) { return s.checklist_id === cid; }).map(function (s) { return s.id; });
    var all = CK.items.filter(function (i) { return ids.indexOf(i.section_id) > -1; });
    return { done: all.filter(function (i) { return clIsDone(prog, i.id); }).length, total: all.length, ask: all.filter(function (i) { return prog && prog[i.id] && prog[i.id].ask; }).length };
  }
  function clBar(done, total, label) {
    var w = el('div', 'cl-prog'); var t = el('div', 'cl-prog-t'); t.append(el('b', null, label || '이해 완료'), el('span', null, done + ' / ' + total + (total ? ' · ' + Math.round(done / total * 100) + '%' : '')));
    var bar = el('div', 'cl-prog-bar'); var f = el('i'); f.style.width = (total ? done / total * 100 : 0) + '%'; bar.append(f); w.append(t, bar); return w;
  }
  function clDrawTrainee() {
    var tabs = $('#clTabs'), box = $('#clBox'); tabs.textContent = ''; box.textContent = '';
    if (!CK.lists.length) { box.append(el('div', 'empty', '아직 공개된 체크리스트가 없어요.')); return; }
    CK.lists.forEach(function (c) { var n = clDoneCount(c.id, CK.prog); tabs.append(chip(clShort(c) + ' ' + n.done + '/' + n.total, c.id === CK.cur, function () { CK.cur = c.id; clDrawTrainee(); })); });
    var c = CK.lists.find(function (x) { return x.id === CK.cur; }); if (!c) return;
    var hd = el('div', 'card cl-head'); var t = el('div', 'cl-title'); t.append(el('h2', null, clShort(c) + ' 체크리스트')); hd.append(t);
    var n = clDoneCount(c.id, CK.prog); hd.append(clBar(n.done, n.total, '이해 완료' + (n.ask ? ' · 다시 질문 ' + n.ask + '개' : ''))); box.append(hd);
    var no = 0, X = clItemsOf(c.id);
    X.secs.forEach(function (s) {
      var items = X.items(s.id); if (!items.length) return;
      var card = el('section', 'card cl-sec'); var sh = el('div', 'cl-sh'); sh.append(el('h3', null, s.title), el('span', 'n', items.filter(function (i) { return clIsDone(CK.prog, i.id); }).length + ' / ' + items.length)); card.append(sh);
      var ol = el('ol', 'cl-items cl-check');
      items.forEach(function (it) {
        no++; var li = el('li'); var lb = el('label', 'cl-row'); var cb = el('input'); cb.type = 'checkbox'; cb.checked = clIsDone(CK.prog, it.id);
        var body = el('div', 'cl-body'); body.append(el('p', null, no + '. ' + it.text)); if (it.note) body.append(el('small', null, it.note));
        lb.append(cb, body); li.append(lb); li.classList.toggle('done', cb.checked); clMemoUI(li, it, CK.prog[it.id] || {});
        cb.onchange = async function () {
          var on = cb.checked; cb.disabled = true;
          var r = await sb.from('checklist_progress').upsert({ trainee_id: S.user.id, item_id: it.id, status: on ? 'done' : 'todo' }, { onConflict: 'trainee_id,item_id' });
          cb.disabled = false;
          if (r.error) { cb.checked = !on; toast('저장하지 못했어요: ' + r.error.message); return; }
          CK.prog[it.id] = Object.assign(CK.prog[it.id] || {}, { status: on ? 'done' : 'todo' });
          var y = window.scrollY; clDrawTrainee(); window.scrollTo(0, y);
        };
        ol.append(li);
      });
      card.append(ol); box.append(card);
    });
  }
  function clIsDone(prog, id) { return !!(prog && prog[id] && prog[id].status === 'done'); }
  // 교육생·직원: 이해 안 되는 부분 메모 / 다시 질문
  function clMemoUI(li, it, p) {
    var wrap = el('div', 'cl-memo');
    if (p.learner_note || p.ask) {
      var mb = el('div', 'cl-mbox' + (p.ask ? ' ask' : '')); mb.append(el('b', null, p.ask ? '❓ 다시 질문' : '내 메모'));
      if (p.learner_note) mb.append(el('p', null, p.learner_note)); wrap.append(mb);
    }
    if (p.trainer_note) { var rb = el('div', 'cl-mbox reply'); rb.append(el('b', null, '💬 교육자 답변'), el('p', null, p.trainer_note)); wrap.append(rb); }
    var btn = el('button', 'cl-mbtn', p.learner_note || p.ask ? '✎ 메모 고치기' : '＋ 메모 · 다시 질문'); btn.type = 'button';
    btn.onclick = function () {
      btn.hidden = true; var f = el('form', 'cl-mform');
      var ta = el('textarea'); ta.rows = 3; ta.placeholder = '이해 안 되는 부분, 다시 물어보고 싶은 것을 적어주세요'; ta.value = p.learner_note || '';
      var al = el('label', 'cl-ask'); var ac = el('input'); ac.type = 'checkbox'; ac.checked = !!p.ask; al.append(ac, el('span', null, '교육자에게 다시 질문하기'));
      var bar = el('div', 'cl-acts'); var sv = el('button', 'btn', '저장'); sv.type = 'submit'; var cc = el('button', 'btn line', '취소'); cc.type = 'button';
      cc.onclick = function () { f.remove(); btn.hidden = false; }; bar.append(sv, cc);
      if (p.learner_note || p.ask) { var dl = el('button', 'btn line danger', '메모 지우기'); dl.type = 'button'; dl.onclick = function () { ta.value = ''; ac.checked = false; f.requestSubmit(); }; bar.append(dl); }
      f.append(ta, al, bar); wrap.append(f); ta.focus();
      f.onsubmit = async function (e) {
        e.preventDefault(); sv.disabled = true;
        var row = { trainee_id: S.user.id, item_id: it.id, learner_note: ta.value.trim() || null, ask: ac.checked };
        if (!CK.prog[it.id]) row.status = 'todo';
        var r = await sb.from('checklist_progress').upsert(row, { onConflict: 'trainee_id,item_id' }); sv.disabled = false;
        if (r.error) { toast('저장하지 못했어요: ' + r.error.message); return; }
        CK.prog[it.id] = Object.assign(CK.prog[it.id] || { status: 'todo' }, { learner_note: row.learner_note, ask: row.ask });
        toast(row.ask ? '질문을 남겼어요' : row.learner_note ? '메모를 저장했어요' : '메모를 지웠어요');
        var y = window.scrollY; clDrawTrainee(); window.scrollTo(0, y);
      };
    };
    wrap.append(btn); li.append(wrap);
  }
  // 관리자: 교육생 메모·질문 보고 답변
  function clAdminMemo(body, it, p) {
    if (p.learner_note || p.ask) { var mb = el('div', 'cl-mbox' + (p.ask ? ' ask' : '')); mb.append(el('b', null, p.ask ? '❓ 다시 질문' : '메모')); if (p.learner_note) mb.append(el('p', null, p.learner_note)); body.append(mb); }
    if (!(p.learner_note || p.ask || p.trainer_note)) return;
    var f = el('form', 'cl-reply'); var ta = el('textarea'); ta.rows = 2; ta.placeholder = '답변 달기 (교육생·직원 화면에 보여요)'; ta.value = p.trainer_note || '';
    var bar = el('div', 'cl-acts'); var sv = el('button', 'btn', p.trainer_note ? '답변 수정' : '답변 저장'); sv.type = 'submit'; bar.append(sv);
    if (p.ask) { var dn = el('button', 'btn line', '질문 해결됨'); dn.type = 'button'; dn.onclick = async function () { var r = await sb.from('checklist_progress').update({ ask: false }).eq('trainee_id', CK.view).eq('item_id', it.id); if (clErr(r)) return; p.ask = false; CK.asks = null; toast('해결됨으로 표시했어요'); clDraw(); }; bar.append(dn); }
    f.append(ta, bar); body.append(f);
    f.onsubmit = async function (e) {
      e.preventDefault(); sv.disabled = true; var v = ta.value.trim() || null;
      var r = await sb.from('checklist_progress').update({ trainer_note: v }).eq('trainee_id', CK.view).eq('item_id', it.id); sv.disabled = false; if (clErr(r)) return;
      p.trainer_note = v; toast(v ? '답변을 남겼어요' : '답변을 지웠어요'); clDraw();
    };
  }
  // 관리자: 모든 질문 모아보기
  async function clLoadAsks() {
    var r = await sb.from('checklist_progress').select('trainee_id,item_id,learner_note,updated_at,trainer_note').eq('ask', true).order('updated_at', { ascending: false }).limit(200);
    CK.asks = r.data || [];
  }
  function clAsksCard(box) {
    if (CK.asks == null) { clLoadAsks().then(function () { if ($('#clView')) clDraw(); }); return; }
    var card = el('div', 'card cl-asks'); var h = el('div', 'cl-sh'); h.append(el('h3', null, '❓ 다시 질문 모아보기'), el('span', 'n', CK.asks.length + '개')); card.append(h);
    if (!CK.asks.length) { card.append(el('p', 'hint', '남은 질문이 없어요.')); box.append(card); return; }
    var ul = el('ul', 'cl-asklist');
    CK.asks.forEach(function (q) {
      var it = CK.items.find(function (i) { return i.id === q.item_id; }); if (!it) return;
      var sec = CK.secs.find(function (s) { return s.id === it.section_id; }), lst = sec && CK.lists.find(function (c) { return c.id === sec.checklist_id; });
      var who = (CK.trainees || []).find(function (a) { return a.id === q.trainee_id; });
      var li = el('li'); var b = el('button', 'cl-askbtn'); b.type = 'button';
      var top = el('div', 'cl-askmeta'); top.append(el('b', null, who ? (who.display_name || who.login_id) : '교육생'), el('span', null, (lst ? clShort(lst) : '') + ' · ' + new Date(q.updated_at).toLocaleDateString('ko-KR', { month: 'numeric', day: 'numeric' })));
      if (q.trainer_note) top.append(el('span', 'tag ok', '답변함'));
      b.append(top, el('p', null, it.text)); if (q.learner_note) b.append(el('small', null, q.learner_note));
      b.onclick = function () { if (lst) CK.cur = lst.id; clPickTrainee(q.trainee_id); };
      li.append(b); ul.append(li);
    });
    card.append(ul); box.append(card);
  }
  // 관리자: 교육생 진도 보기
  async function clLoadTrainees() {
    if (CK.trainees) return;
    var r = await sb.rpc('admin_list_accounts'); CK.trainees = (r.data || []).filter(function (a) { return (a.role === 'trainee' || a.role === 'employee') && !a.is_admin; }).sort(function (a, b) { return (a.role === 'trainee' ? 0 : 1) - (b.role === 'trainee' ? 0 : 1); });
  }
  async function clPickTrainee(id) {
    CK.view = id || null; CK.vprog = {};
    if (id) { var r = await sb.from('checklist_progress').select('item_id,status,learner_note,ask,trainer_note,replied_at').eq('trainee_id', id); (r.data || []).forEach(function (p) { CK.vprog[p.item_id] = p; }); }
    clDraw();
  }
  function clErr(r) { if (r.error) { toast('저장하지 못했어요: ' + r.error.message); return true; } return false; }
  function clNext(arr) { return arr.reduce(function (m, x) { return Math.max(m, x.sort_order || 0); }, -1) + 1; }
  async function clSwap(table, list, i, d) {
    var j = i + d; if (j < 0 || j >= list.length) return;
    var a = list[i], b = list[j], sa = a.sort_order, sb2 = b.sort_order; if (sa === sb2) { sa = i; sb2 = j; }
    var r = await Promise.all([sb.from(table).update({ sort_order: sb2 }).eq('id', a.id), sb.from(table).update({ sort_order: sa }).eq('id', b.id)]);
    if (r.some(function (x) { return x.error; })) { toast('순서를 바꾸지 못했어요'); return; }
    a.sort_order = sb2; b.sort_order = sa; clDraw();
  }
  function clInline(fields, onSave, onCancel) {
    var f = el('form', 'cl-inline'); var ins = fields.map(function (x) { var i = el(x.area ? 'textarea' : 'input'); if (x.area) i.rows = 2; i.value = x.value || ''; i.placeholder = x.ph || ''; f.append(i); return i; });
    var bar = el('div', 'cl-acts'); var sv = el('button', 'btn', '저장'); sv.type = 'submit'; var cc = el('button', 'btn line', '취소'); cc.type = 'button'; cc.onclick = onCancel; bar.append(sv, cc); f.append(bar);
    f.onsubmit = async function (e) { e.preventDefault(); sv.disabled = true; await onSave(ins.map(function (i) { return i.value.trim(); })); sv.disabled = false; };
    setTimeout(function () { ins[0].focus(); }, 0); return f;
  }
  function ib(txt, title, fn, cls) { var b = el('button', 'ib' + (cls ? ' ' + cls : ''), txt); b.type = 'button'; b.title = title; b.setAttribute('aria-label', title); b.onclick = fn; return b; }
  function clDraw() {
    var tabs = $('#clTabs'), box = $('#clBox'); tabs.textContent = ''; box.textContent = '';
    CK.lists.forEach(function (c) {
      var n = CK.items.filter(function (it) { return CK.secs.some(function (s) { return s.id === it.section_id && s.checklist_id === c.id; }); }).length;
      tabs.append(chip(clShort(c), c.id === CK.cur, function () { CK.cur = c.id; CK.edit = null; clDraw(); }, n));
    });
    var add = el('button', 'chip cl-add', '+ 체크리스트'); add.type = 'button'; add.onclick = function () { CK.edit = 'newlist'; clDraw(); }; tabs.append(add);
    if (CK.edit === 'newlist') {
      var nc = el('div', 'card'); nc.append(el('h2', null, '새 체크리스트'));
      var sel = el('select'); Object.keys(CL_DEV).forEach(function (k) { var o = el('option', null, CL_DEV[k]); o.value = k; sel.append(o); });
      var f = clInline([{ ph: '이름 (예: 교육자 체크리스트 - 벽걸이에어컨)' }], async function (v) {
        if (!v[0]) return; var r = await sb.from('checklists').insert({ title: v[0], device: sel.value, sort_order: clNext(CK.lists) }).select().single();
        if (clErr(r)) return; CK.lists.push(r.data); CK.cur = r.data.id; CK.edit = null; toast('만들었어요'); clDraw();
      }, function () { CK.edit = null; clDraw(); });
      var fl = el('div', 'fld'); fl.append(el('label', null, '종류'), sel); f.insertBefore(fl, f.lastChild); nc.append(f); box.append(nc);
    }
    var pv = el('div', 'card cl-viewer'); var vl = el('label', null, '교육생·직원 진도 보기'); var vs = el('select'); vs.id = 'clView';
    var o0 = el('option', null, '선택 안 함 (편집 모드)'); o0.value = ''; vs.append(o0);
    (CK.trainees || []).forEach(function (a) { var o = el('option', null, (a.display_name || a.login_id) + ' · ' + roleLabel(a)); o.value = a.id; if (a.id === CK.view) o.selected = true; vs.append(o); });
    if (!CK.trainees) { var ol0 = el('option', null, '교육생 불러오는 중…'); ol0.disabled = true; vs.append(ol0); clLoadTrainees().then(function () { if ($('#clView')) clDraw(); }); }
    else if (!CK.trainees.length) { var on0 = el('option', null, '교육생·직원 계정이 없어요'); on0.disabled = true; vs.append(on0); }
    vs.onchange = function () { clPickTrainee(vs.value); };
    vl.htmlFor = 'clView'; pv.append(vl, vs); box.append(pv);
    if (!CK.view && CK.edit !== 'newlist') clAsksCard(box);
    var c = CK.lists.find(function (x) { return x.id === CK.cur; });
    if (!c) { if (CK.edit !== 'newlist') box.append(el('div', 'empty', '체크리스트가 없어요. 「+ 체크리스트」로 만들어 주세요.')); return; }
    // 머리
    var hd = el('div', 'card cl-head');
    if (CK.edit === 'list') {
      hd.append(clInline([{ value: c.title, ph: '이름' }, { value: c.note, ph: '메모 (선택)', area: true }], async function (v) {
        if (!v[0]) return; var r = await sb.from('checklists').update({ title: v[0], note: v[1] || null }).eq('id', c.id); if (clErr(r)) return;
        c.title = v[0]; c.note = v[1] || null; CK.edit = null; clDraw();
      }, function () { CK.edit = null; clDraw(); }));
    } else {
      var t = el('div', 'cl-title'); t.append(el('h2', null, c.title), el('span', 'tag', CL_DEV[c.device] || c.device));
      var acts = el('div', 'cl-acts');
      acts.append(ib('✎ 이름·메모', '이름·메모 고치기', function () { CK.edit = 'list'; clDraw(); }),
        ib('삭제', '체크리스트 삭제', async function () {
          var cnt = CK.secs.filter(function (s) { return s.checklist_id === c.id; }).length;
          if (!confirm('「' + c.title + '」' + (cnt ? '과 안의 구역·항목을 전부' : '를') + ' 지울까요? 되돌릴 수 없어요.')) return;
          var sids = CK.secs.filter(function (s) { return s.checklist_id === c.id; }).map(function (s) { return s.id; });
          if (sids.length) { var r1 = await sb.from('checklist_items').delete().in('section_id', sids); if (clErr(r1)) return; var r2 = await sb.from('checklist_sections').delete().in('id', sids); if (clErr(r2)) return; }
          var r3 = await sb.from('checklists').delete().eq('id', c.id); if (clErr(r3)) return;
          CK.items = CK.items.filter(function (i) { return sids.indexOf(i.section_id) < 0; }); CK.secs = CK.secs.filter(function (s) { return s.checklist_id !== c.id; });
          CK.lists = CK.lists.filter(function (x) { return x.id !== c.id; }); CK.cur = CK.lists[0] ? CK.lists[0].id : null; toast('지웠어요'); clDraw();
        }, 'danger'));
      t.append(acts); hd.append(t);
      if (c.note) hd.append(el('p', 'cl-note', c.note));
      if (CK.view) { var tn = (CK.trainees || []).find(function (a) { return a.id === CK.view; }); var dn = clDoneCount(c.id, CK.vprog); hd.append(clBar(dn.done, dn.total, (tn ? (tn.display_name || tn.login_id) : '교육생') + ' 이해 완료' + (dn.ask ? ' · 질문 ' + dn.ask + '개' : '')));
        var vr = tn && tn.role === 'employee' ? 'employee' : 'trainee', vw = vr === 'employee' ? '직원' : '교육생';
        if ((c.audience || []).indexOf(vr) < 0) hd.append(el('p', 'cl-note', '이 체크리스트는 아직 ' + vw + '에게 공개 안 돼 있어요. 아래 「' + vw + '에게도 공개」를 켜야 체크할 수 있어요.')); }
      [['trainee', '교육생에게도 공개', '켜면 교육생이 「내 체크리스트」에서 보고 체크할 수 있어요 (과정에 맞는 것만)'], ['employee', '직원에게도 공개', '켜면 직원도 「내 체크리스트」에서 보고 체크할 수 있어요']].forEach(function (x) {
        var sw = el('label', 'cl-sw'); var cb = el('input'); cb.type = 'checkbox'; cb.checked = (c.audience || []).indexOf(x[0]) > -1;
        cb.onchange = async function () {
          var aud = (c.audience || ['trainer']).filter(function (a) { return a !== x[0]; }); if (cb.checked) aud.push(x[0]);
          var r = await sb.from('checklists').update({ audience: aud }).eq('id', c.id); if (clErr(r)) { cb.checked = !cb.checked; return; }
          c.audience = aud; toast(cb.checked ? x[1] + '했어요' : x[1].replace('에게도 공개', '에게 공개를 껐어요'));
          if (CK.view) clDraw();
        };
        sw.append(cb, el('span', null, x[1]), el('small', null, x[2])); hd.append(sw);
      });
    }
    box.append(hd);
    // 구역
    var secs = CK.secs.filter(function (s) { return s.checklist_id === c.id; }).sort(function (a, b) { return a.sort_order - b.sort_order; });
    var no = 0;
    secs.forEach(function (s, si) {
      var card = el('section', 'card cl-sec');
      var items = CK.items.filter(function (i) { return i.section_id === s.id; }).sort(function (a, b) { return a.sort_order - b.sort_order; });
      if (CK.edit === 'sec:' + s.id) {
        card.append(clInline([{ value: s.title, ph: '구역 이름' }], async function (v) { if (!v[0]) return; var r = await sb.from('checklist_sections').update({ title: v[0] }).eq('id', s.id); if (clErr(r)) return; s.title = v[0]; CK.edit = null; clDraw(); }, function () { CK.edit = null; clDraw(); }));
      } else {
        var sh = el('div', 'cl-sh'); sh.append(el('h3', null, s.title), el('span', 'n', items.length + '개'));
        var sa = el('div', 'cl-acts');
        sa.append(ib('✎', '구역 이름 고치기', function () { CK.edit = 'sec:' + s.id; clDraw(); }), ib('↑', '구역 위로', function () { clSwap('checklist_sections', secs, si, -1); }), ib('↓', '구역 아래로', function () { clSwap('checklist_sections', secs, si, 1); }),
          ib('삭제', '구역 삭제', async function () {
            if (!confirm('「' + s.title + '」 구역' + (items.length ? '과 항목 ' + items.length + '개를' : '을') + ' 지울까요?')) return;
            if (items.length) { var r1 = await sb.from('checklist_items').delete().eq('section_id', s.id); if (clErr(r1)) return; }
            var r2 = await sb.from('checklist_sections').delete().eq('id', s.id); if (clErr(r2)) return;
            CK.items = CK.items.filter(function (i) { return i.section_id !== s.id; }); CK.secs = CK.secs.filter(function (x) { return x.id !== s.id; }); clDraw();
          }, 'danger'));
        sh.append(sa); card.append(sh);
      }
      var ol = el('ol', 'cl-items');
      items.forEach(function (it, ii) {
        no++; var li = el('li');
        if (CK.edit === 'item:' + it.id) {
          li.append(clInline([{ value: it.text, ph: '항목 내용', area: true }, { value: it.note, ph: '메모 (선택)' }], async function (v) {
            if (!v[0]) return; var r = await sb.from('checklist_items').update({ text: v[0], note: v[1] || null }).eq('id', it.id); if (clErr(r)) return;
            it.text = v[0]; it.note = v[1] || null; CK.edit = null; clDraw();
          }, function () { CK.edit = null; clDraw(); }));
        } else {
          var num = el('span', 'cl-no', String(no)); if (CK.view && clIsDone(CK.vprog, it.id)) { num.textContent = '✓'; num.classList.add('ok'); li.classList.add('done'); } var body = el('div', 'cl-body'); body.append(el('p', null, it.text)); if (it.note) body.append(el('small', null, it.note)); if (CK.view && CK.vprog[it.id]) clAdminMemo(body, it, CK.vprog[it.id]);
          var ia = el('div', 'cl-acts');
          ia.append(ib('✎', '항목 고치기', function () { CK.edit = 'item:' + it.id; clDraw(); }), ib('↑', '위로', function () { clSwap('checklist_items', items, ii, -1); }), ib('↓', '아래로', function () { clSwap('checklist_items', items, ii, 1); }),
            ib('✕', '항목 삭제', async function () { if (!confirm('이 항목을 지울까요?\n' + it.text)) return; var r = await sb.from('checklist_items').delete().eq('id', it.id); if (clErr(r)) return; CK.items = CK.items.filter(function (x) { return x.id !== it.id; }); clDraw(); }, 'danger'));
          li.append(num, body, ia);
        }
        ol.append(li);
      });
      card.append(ol);
      var af = el('form', 'cl-addi'); var ai = el('input'); ai.placeholder = '+ 항목 추가 (입력 후 Enter)'; var ab = el('button', 'btn line', '추가'); ab.type = 'submit'; af.append(ai, ab);
      af.onsubmit = async function (e) {
        e.preventDefault(); var v = ai.value.trim(); if (!v) return; ab.disabled = true;
        var r = await sb.from('checklist_items').insert({ section_id: s.id, text: v, sort_order: clNext(items) }).select().single(); ab.disabled = false;
        if (clErr(r)) return; CK.items.push(r.data); clDraw();
        var again = document.querySelector('[data-sec="' + s.id + '"] .cl-addi input'); if (again) again.focus();
      };
      card.dataset.sec = s.id; card.append(af); box.append(card);
    });
    if (CK.edit === 'newsec') {
      var ns = el('div', 'card'); ns.append(clInline([{ ph: '새 구역 이름 (예: 분해, 조립, 테스트)' }], async function (v) {
        if (!v[0]) return; var r = await sb.from('checklist_sections').insert({ checklist_id: c.id, title: v[0], sort_order: clNext(secs) }).select().single(); if (clErr(r)) return;
        CK.secs.push(r.data); CK.edit = null; clDraw();
      }, function () { CK.edit = null; clDraw(); })); box.append(ns);
    } else { var nb = el('button', 'btn line wide', '+ 구역 추가'); nb.type = 'button'; nb.onclick = function () { CK.edit = 'newsec'; clDraw(); }; box.append(nb); }
  }
  /* ---------- AS 팁 ---------- */
  function renderTips() {
    var TYPES = [['all', '전체', function () { return true; }], ['as', 'AS 사례', function (p) { return p.board_type === 'as'; }], ['tip', '작업 팁', function (p) { return p.board_type === 'tip'; }], ['mine', '내 글', function (p) { return S.user && p.author_id === S.user.id; }]];
    var ITEMS = [['all', '전체', function () { return true; }], ['ac', '에어컨', function (p) { return p.product_category === 'ac'; }], ['washer', '세탁기', function (p) { return p.product_category === 'washer'; }], ['dryer', '건조기', function (p) { return p.product_category === 'dryer'; }], ['other', '기타', function (p) { return ['ac', 'washer', 'dryer'].indexOf(p.product_category) < 0; }]];
    if (!TYPES.some(function (x) { return x[0] === F.tcat; })) F.tcat = 'all';
    if (!ITEMS.some(function (x) { return x[0] === F.titem; })) F.titem = 'all';
    var tf = TYPES.find(function (x) { return x[0] === F.tcat; })[2], itf = ITEMS.find(function (x) { return x[0] === F.titem; })[2];
    var c = $('#tcat'), ci = $('#titem'); c.textContent = ''; ci.textContent = '';
    TYPES.forEach(function (x) { c.append(chip(x[1], F.tcat === x[0], function () { F.tcat = x[0]; renderTips(); }, S.posts.filter(x[2]).filter(itf).length)); });
    ITEMS.forEach(function (x) { var n = S.posts.filter(tf).filter(x[2]).length; if (x[0] !== 'all' && x[0] !== F.titem && !n) return; ci.append(chip(x[1], F.titem === x[0], function () { F.titem = x[0]; renderTips(); }, n)); });
    var q = $('#tq').value.trim(), l = $('#tlist'); l.textContent = '';
    var rows = S.posts.filter(tf).filter(itf).filter(function (p) { return !q || has([p.title, p.issue, p.content, p.manufacturer, p.item, p.model].join(' '), q); });
    if (!rows.length) { l.append(el('div', 'empty', q ? '"' + q + '" 관련 글이 없어요. 오늘 겪은 사례를 올려주세요.' : '해당하는 글이 없어요.')); return; }
    rows.forEach(function (p) { l.append(postCard(p)); });
  }
  function postCard(p) {
    var a = el('a', 'post'); a.href = '#post-' + p.id;
    var tr = el('div', 'top-row'); tr.append(catTag(p)); if (p.image_urls && p.image_urls.length) tr.append(el('span', 'tag', '사진 ' + p.image_urls.length));
    var ft = el('div', 'ft'); ft.append(el('span', null, (p.author_name || '') + (p.author_name ? ' 기사' : '')), el('span', null, fullDate(p.created_at)));
    a.append(tr, el('h3', null, p.title), el('p', 'ex', p.content || ''), ft); return a;
  }
  function renderPost(id) {
    var d = $('#pdetail'); d.textContent = '';
    var back = el('button', 'back', '← AS·작업 팁 목록'); back.type = 'button'; back.onclick = function () { location.hash = 'tips'; };
    var p = S.posts.find(function (x) { return x.id === id; });
    if (!p) { d.append(back, el('div', 'empty', '글을 찾을 수 없어요.')); return; }
    var card = el('article', 'card'); var tr = el('div', 'top-row'); tr.append(catTag(p));
    card.append(tr, el('h1', null, p.title));
    var kv = el('dl', 'kv');
    [['제조사', p.manufacturer], ['제품', p.item], ['모델', p.model], ['증상', p.issue], ['작성', (p.author_name || '-') + ' · ' + fullDate(p.created_at)]].forEach(function (r) { kv.append(el('dt', null, r[0]), el('dd', null, r[1] || '-')); });
    var pb = el('div', 'post-body'); pb.append(linkify(p.content || '')); card.append(kv, pb);
    var yts = []; String(p.content || '').replace(/https?:\/\/[^\s<>"']+/g, function (u) { u = u.replace(/[.,)\]]+$/, ''); if (/youtu\.?be/.test(u) && ytEmbed(u) && yts.indexOf(u) < 0) yts.push(u); return u; });
    if (yts.length) { var pv = el('div', 'post-videos'); yts.forEach(function (u, i) { pv.append(videoBox(u, '영상' + (yts.length > 1 ? ' ' + (i + 1) : ''))); }); card.append(pv); }
    var imgs = (p.image_urls || []).map(safeUrl).filter(Boolean);
    if (imgs.length) { var g = el('div', 'imgs' + (imgs.length === 1 ? ' one' : '')); imgs.forEach(function (u) { g.append(zoomable(u, p.title)); }); card.append(g); }
    var canDel = S.user && (p.author_id === S.user.id || (S.profile && S.profile.is_admin));
    if (canDel) {
      var row = el('div', 'row-end'); var del = el('button', 'btn line sm', '삭제'); del.type = 'button';
      del.onclick = function () {
        row.textContent = ''; row.append(el('span', 'hint', '이 글을 삭제할까요? 되돌릴 수 없어요.'));
        var y = el('button', 'btn danger sm', '삭제'); y.type = 'button'; var n = el('button', 'btn line sm', '취소'); n.type = 'button';
        n.onclick = function () { renderPost(id); };
        y.onclick = async function () { y.disabled = true; var r = await sb.from('board_posts').delete().eq('id', p.id); if (r.error) { toast('삭제하지 못했어요.'); y.disabled = false; return; } S.posts = S.posts.filter(function (x) { return x.id !== p.id; }); renderCounts(); toast('삭제했어요'); location.hash = 'tips'; };
        row.append(n, y);
      };
      var ed = el('button', 'btn line sm', '수정'); ed.type = 'button'; ed.onclick = function () { openTipForm(p); };
      row.append(ed, del); card.append(row);
    }
    d.append(back, card);
  }
  $('#tq').addEventListener('input', function () { renderTips(); });

  /* 글쓰기 */
  var modal = $('#modal'), files = [], editPost = null, keepUrls = [];
  function closeModal(how) { closeOv('#modal', how); }
  function drawTipThumbs() {
    var pv = $('#f7prev'); pv.textContent = '';
    keepUrls.forEach(function (u, i) { var w = el('span', 'th-keep'); var im = el('img'); im.alt = ''; im.src = u; var x = el('button', 'th-x', '✕'); x.type = 'button'; x.title = '이 사진 빼기'; x.onclick = function () { keepUrls.splice(i, 1); drawTipThumbs(); }; w.append(im, x); pv.append(w); });
    files.forEach(function (f) { var i = el('img'); i.alt = ''; i.src = URL.createObjectURL(f); pv.append(i); });
  }
  function openTipForm(p) {
    var f = $('#tipForm'); editPost = p || null; files = []; $('#f7').value = ''; $('#tipMsg').textContent = '';
    if (p) {
      $('#f0').value = p.board_type || 'as'; $('#f1').value = p.product_category || 'other'; $('#f2').value = p.manufacturer || ''; $('#f3').value = p.item || '';
      $('#f4').value = p.model || ''; $('#f5').value = p.issue || ''; $('#f6').value = p.content || ''; keepUrls = (p.image_urls || []).slice();
      $('#mh').textContent = '글 수정하기'; $('#tipSubmit').textContent = '수정 저장';
    } else {
      if (f.dataset.mode === 'edit') f.reset(); keepUrls = [];
      if (F.tcat === 'as' || F.tcat === 'tip') $('#f0').value = F.tcat;
      if (F.titem && F.titem !== 'all') $('#f1').value = F.titem;
      $('#mh').textContent = '현장 사례 올리기'; $('#tipSubmit').textContent = '올리기';
    }
    f.dataset.mode = p ? 'edit' : 'new'; drawTipThumbs(); openOv('#modal'); $('#f2').focus();
  }
  $('#writeTip').onclick = function () { openTipForm(null); };
  $('#mclose').onclick = function () { closeModal(); };
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  $('#f7').addEventListener('change', function () {
    var room = Math.max(0, 5 - keepUrls.length); files = Array.prototype.slice.call(this.files || [], 0, room); drawTipThumbs();
    if ((this.files || []).length > room) toast('사진은 모두 합쳐 5장까지만 올라가요');
  });
  function shrink(file) {
    return new Promise(function (res) {
      var img = new Image(); img.onload = function () {
        var max = 1600, w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, max / Math.max(w, h));
        var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(function (b) { res(b || file); }, 'image/jpeg', 0.85);
      }; img.onerror = function () { res(file); }; img.src = URL.createObjectURL(file);
    });
  }
  $('#tipForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    var btn = $('#tipSubmit'), msg = $('#tipMsg'); btn.disabled = true; msg.className = 'err'; msg.textContent = '올리는 중…';
    try {
      var urls = [];
      for (var i = 0; i < files.length; i++) {
        var blob = await shrink(files[i]);
        var path = S.user.id + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.jpg';
        var up = await sb.storage.from('board-images').upload(path, blob, { contentType: 'image/jpeg' });
        if (up.error) throw new Error('사진 업로드 실패');
        urls.push(sb.storage.from('board-images').getPublicUrl(path).data.publicUrl);
      }
      var man = $('#f2').value.trim(), item = $('#f3').value.trim(), model = $('#f4').value.trim(), issue = $('#f5').value.trim();
      var row = { board_type: $('#f0').value, product_category: $('#f1').value, manufacturer: man, item: item, model: model, issue: issue,
        title: man + '/' + item + '/' + model + ' ' + issue, content: $('#f6').value, image_urls: keepUrls.concat(urls) };
      var cols = 'id,board_type,manufacturer,item,model,issue,title,content,author_id,author_name,created_at,product_category,image_urls', r;
      if (editPost) r = await sb.from('board_posts').update(row).eq('id', editPost.id).select(cols).single();
      else { row.author_id = S.user.id; row.author_name = S.profile.display_name; r = await sb.from('board_posts').insert(row).select(cols).single(); }
      if (r.error) throw new Error('저장 실패');
      if (editPost) { var k = S.posts.findIndex(function (x) { return x.id === editPost.id; }); if (k > -1) S.posts[k] = r.data; }
      else S.posts.unshift(r.data);
      renderCounts();
      var was = !!editPost; this.reset(); this.dataset.mode = 'new'; files = []; keepUrls = []; editPost = null; $('#f7prev').textContent = ''; closeModal('keep');
      toast(was ? '수정했어요' : '사례를 올렸어요');
      if (location.hash === '#post-' + r.data.id) renderPost(r.data.id); else location.hash = 'post-' + r.data.id;
    } catch (err) { msg.textContent = err.message + '. 다시 시도해 주세요.'; }
    btn.disabled = false;
  });

  var MOT_PARTS = [
    { g: '기본 자세', id: 'promise', t: '우리의 약속', d: '보여주기식 청소 거부, 고객과의 친밀함' },
    { g: '기본 자세', id: 'mot', t: 'MOT 6대 원칙', d: '고객을 만나는 순간마다 지킬 6가지' },
    { g: '기본 자세', id: 'dress', t: '복장·용모 규정', d: '유니폼, 양말, 장화 · 체크리스트' },
    { g: '상담부터 방문 전까지', id: 'step1', t: 'STEP 1 상담·예약', d: '전화상담 · 온라인 예약 멘트' },
    { g: '상담부터 방문 전까지', id: 'step2', t: 'STEP 2 기사 배정·사전 크로스체크', d: '예약 확인, 모델·환경 점검' },
    { g: '상담부터 방문 전까지', id: 'step3', t: 'STEP 3 방문 전날·당일 연락', d: '알림톡 · 도착 연락' },
    { g: '현장 작업', c: 'washer', id: 'step4', t: 'STEP 4 세탁기 현장 프로세스', d: '도착부터 테스트·퇴실까지 · 부품 설명 멘트' },
    { g: '현장 작업', c: 'ac', id: 'step5', t: 'STEP 5 에어컨 현장 프로세스', d: '테스트·보양·LG 브라켓·냄새 안내' },
    { g: '운영·제도', id: 'calendar', t: '캘린더 사용법', d: '일정 확인, 결제 입력, 정산' },
    { g: '운영·제도', id: 'review', t: '리뷰적립금', d: '네이버 영수증 리뷰 안내와 적립' },
    { g: '운영·제도', id: 'award', t: '만족도 1위 포상', d: '평가 항목과 포상 기준' },
    { g: '운영·제도', id: 'faq', t: '자주 묻는 질문', d: '현장에서 자주 받는 질문 정리' }
  ];
  var PERMS = [
    ['models_ac', '분해조립 · 에어컨'], ['models_washer', '분해조립 · 세탁기·건조기'], ['tips', 'AS·작업 팁'],
    ['errors', '에러코드 · LED 진단'], ['manuals', '작업매뉴얼 (MOT)'], ['tools', '공구 구매리스트'], ['partner', '협력점 전용 글']
  ];
  var PRESET = {
    employee: ['models_ac', 'models_washer', 'tips', 'errors', 'manuals', 'tools'],
    partner: ['models_ac', 'models_washer', 'tips', 'errors', 'manuals', 'tools', 'partner'],
    trainee_ac: ['models_ac', 'tips', 'errors', 'manuals', 'tools'],
    trainee_washer: ['models_washer', 'tips', 'errors', 'manuals', 'tools'],
    trainee_all: ['models_ac', 'models_washer', 'tips', 'errors', 'manuals', 'tools']
  };
  function can(p) {
    var pr = S.profile || {}; if (pr.is_admin) return true;
    if (!pr.perms) return p !== 'partner';
    return pr.perms.indexOf(p) > -1;
  }
  // 어느 메뉴를 보여줄지 (key: 화면 이름)
  function canView(key) {
    if (key === 'models' || key === 'model') return can('models_ac') || can('models_washer');
    if (key === 'tips' || key === 'post') return can('tips');
    if (key === 'errors') return can('errors');
    if (key === 'tools') return can('tools');
    if (key === 'checklist') return !!(S.profile && S.profile.is_admin) || myClLists().length > 0;
    if (key === 'exam') return !!(S.profile && S.profile.is_admin) || !!clLearner();
    if (key === 'manuals' || key === 'manual' || key === 'mot') return can('manuals') || (can('partner') && S.manuals.some(function (m) { return m.audience && m.audience.length; }));
    return true;
  }
  function myMotParts() {
    if (!can('manuals')) return [];
    return MOT_PARTS.filter(function (p) { return !p.c || (p.c === 'ac' ? can('models_ac') : can('models_washer')); });
  }
  // 계정 권한에 맞는 자료만 남기기
  function applyPermFilter() {
    var ac = can('models_ac'), wa = can('models_washer');
    var names = [], keys = [];
    if (ac) { names.push('에어컨'); keys.push('ac'); } if (wa) { names.push('세탁기', '건조기'); keys.push('washer', 'dryer'); }
    var partial = !(ac && wa);
    if (!names.length) { S.cats = []; S.groups = []; S.brands = []; S.models = []; }
    else if (partial) {
      S.cats = S.cats.filter(function (x) { return names.indexOf(x.name) > -1; });
      var catIds = S.cats.map(function (x) { return x.id; });
      S.groups = S.groups.filter(function (g) { return catIds.indexOf(g.category_id) > -1; });
      var gIds = S.groups.map(function (g) { return g.id; });
      S.brands = S.brands.filter(function (b) { return gIds.indexOf(b.group_id) > -1; });
      var bIds = S.brands.map(function (b) { return b.id; });
      S.models = S.models.filter(function (m) { return bIds.indexOf(m.brand_id) > -1; });
    }
    if (!can('tips')) S.posts = [];
    else if (partial) S.posts = S.posts.filter(function (p) { return !p.product_category || p.product_category === 'other' || keys.indexOf(p.product_category) > -1; });
    if (!can('errors')) { S.codes = []; S.leds = []; }
    else if (partial) {
      S.codes = S.codes.filter(function (x) { return !x.device_type || names.indexOf(x.device_type) > -1; });
      S.leds = S.leds.filter(function (x) { return !x.device_type || names.indexOf(x.device_type) > -1; });
    }
    if (!can('manuals')) S.manuals = S.manuals.filter(function (m) { return m.audience && m.audience.length; });
    if (!can('tools')) S.tools = [];
    F.cat = S.cats[0] ? S.cats[0].id : null;
    applyNav();
  }
  function applyNav() {
    var adm = !!(S.profile && S.profile.is_admin);
    $('#clNav').textContent = adm ? '교육자 체크리스트' : '내 체크리스트';
    $('#clToEx').hidden = !canView('exam'); $('#exToCl').hidden = !canView('checklist');
    $('#clHead').textContent = adm ? '교육자 체크리스트' : '내 체크리스트';
    $('#clSub').textContent = adm ? '교육할 때 빠뜨리지 않게 · 교육생 진도도 여기서 봐요' : '배운 내용을 이해했으면 체크하세요 · 체크한 건 저장돼요';
    document.querySelectorAll('[data-v]').forEach(function (a) { var v = a.getAttribute('data-v'); if (v === 'admin' || v === 'home') return; a.hidden = !canView(v); });
    var ft = $('#feedTips').closest('.card'), qc = $('#quickCode').closest('.card'); ft.hidden = !can('tips'); qc.hidden = !can('errors');
    ft.parentNode.hidden = ft.hidden && qc.hidden; ft.parentNode.classList.toggle('one', ft.hidden !== qc.hidden);
    var ct = document.querySelector('.tabbar a[data-v="checklist"]');
    if (ct) { var cOk = canView('checklist'), eOk = canView('exam'); ct.hidden = !(cOk || eOk); ct.href = cOk ? '#checklist' : '#exam'; ct.lastChild.textContent = cOk ? '체크' : '시험'; }
    var tb = document.querySelector('.tabbar'); if (tb) tb.style.gridTemplateColumns = 'repeat(' + tb.querySelectorAll('a:not([hidden])').length + ',1fr)';
  }
  /* ---------- MOT 매뉴얼 (센터 안에서 보기) ---------- */
  var motState = { loaded: false, loading: null };
  function motTop() { var t = document.querySelector('.top'); return t ? t.getBoundingClientRect().height : 64; }
  async function renderMot(part) {
    $('#motBack').onclick = function () { location.hash = 'manuals'; };
    var host = $('#motHost');
    if (motState.loaded) { showMotPart(part); return; }
    if (!motState.loading) motState.loading = (async function () {
      var root = host.shadowRoot || host.attachShadow({ mode: 'open' });
      root.innerHTML = '<p style="padding:24px;color:#5B6B7A">불러오는 중…</p>';
      try {
        var res = await fetch('/mot/content.html', { cache: 'no-cache' }); if (!res.ok) throw new Error(res.status);
        var doc = new DOMParser().parseFromString(await res.text(), 'text/html');
        var css = Array.prototype.map.call(doc.querySelectorAll('style'), function (s) { return s.textContent; }).join('\n')
          .replace(/:root/g, ':host').replace(/(^|[}\s,])html\s*\{/g, '$1:host{').replace(/(^|[}\s,])body\s*\{/g, '$1.motbody{');
        css += '\n:host{display:block}.motbody{background:transparent}.hero{border-radius:18px;padding:28px 22px 26px}.hero .brand{display:none}' +
          '.chipnav{top:var(--hdr,64px);border-radius:0 0 12px 12px}.wrap{padding:16px 0 40px}.side{display:none!important}@media (min-width:1000px){.wrap{grid-template-columns:1fr}}' +
          '.lb{position:fixed;inset:0;z-index:90}' +
          '.motpn{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:4px}.motpn .pn{display:block;background:#fff;border:1px solid var(--line);border-radius:14px;padding:12px 14px;text-decoration:none;color:var(--navy)}.motpn .next{text-align:right}.motpn small{display:block;color:var(--teal);font-weight:800;font-size:12px}.motpn b{font-size:14px;line-height:1.4}.sec[hidden],.hero[hidden],.chipnav[hidden]{display:none!important}';
        doc.querySelectorAll('img').forEach(function (i) { var a = i.getAttribute('src') || ''; if (/^img\//.test(a)) i.setAttribute('src', '/mot/' + a); i.setAttribute('loading', 'lazy'); });
        var body = doc.body; Array.prototype.slice.call(body.querySelectorAll('script')).forEach(function (x) { x.remove(); });
        Array.prototype.slice.call(body.children).forEach(function (c) { if (c.tagName === 'A' && c.getAttribute('href') === '/') c.remove(); });
        root.innerHTML = '';
        var st = document.createElement('style'); st.textContent = css; root.append(st);
        var wrapEl = document.createElement('div'); wrapEl.className = 'motbody';
        while (body.firstChild) wrapEl.append(body.firstChild);
        root.append(wrapEl);
        // 목차 링크: 주소(#)를 바꾸지 않고 그 위치로 스크롤
        root.addEventListener('click', function (e) {
          var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
          var t = root.getElementById(a.getAttribute('href').slice(1)); if (!t) return;
          e.preventDefault(); var nav = root.querySelector('.chipnav');
          var off = motTop() + (nav ? nav.getBoundingClientRect().height : 0) + 8;
          window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - off, behavior: 'smooth' });
        });
        var lb = root.getElementById('lb'), im = root.getElementById('lbimg');
        root.querySelectorAll('[data-zoom]').forEach(function (b) { b.addEventListener('click', function () { var s = b.querySelector('img'); im.src = s.src; im.alt = s.alt; lb.classList.add('on'); }); });
        if (lb) lb.addEventListener('click', function () { lb.classList.remove('on'); });
        root.querySelectorAll('.copy').forEach(function (b) { b.addEventListener('click', function () { var t = b.getAttribute('data-copy'); try { navigator.clipboard.writeText(t).then(function () { b.textContent = '복사됐어요'; setTimeout(function () { b.textContent = '문자 복사하기'; }, 1500); }, function () { b.textContent = '복사 실패: 길게 눌러 직접 복사해 주세요'; }); } catch (err) { b.textContent = '복사 실패: 길게 눌러 직접 복사해 주세요'; } }); });
        motState.loaded = true;
      } catch (err) { root.innerHTML = '<p style="padding:24px;color:#D64545">MOT 매뉴얼을 불러오지 못했어요. 새로고침해 주세요.</p>'; motState.loading = null; }
    })();
    await motState.loading; if (motState.loaded) showMotPart(part);
  }
  function showMotPart(part) {
    var host = $('#motHost'), root = host.shadowRoot; if (!root) return;
    var LIST = myMotParts(); var idx = LIST.findIndex(function (p) { return p.id === part; }); if (idx < 0) idx = 0;
    var cur = LIST[idx];
    root.querySelectorAll('.sec').forEach(function (sc) { sc.hidden = sc.id !== cur.id; });
    var hero = root.querySelector('.hero'), nav = root.querySelector('.chipnav'); if (hero) hero.hidden = true; if (nav) nav.hidden = true;
    var pn = root.getElementById('motPN'); if (!pn) { pn = document.createElement('div'); pn.id = 'motPN'; pn.className = 'motpn'; var mainEl = root.querySelector('main'); (mainEl || root).append(pn); }
    pn.textContent = '';
    var prev = LIST[idx - 1], next = LIST[idx + 1];
    function btn(p, dir) { var a = document.createElement('a'); a.href = '/#mot/' + p.id; a.className = 'pn ' + dir; a.innerHTML = '<small>' + (dir === 'prev' ? '← 이전' : '다음 →') + '</small>'; var b = document.createElement('b'); b.textContent = p.t; a.append(b); a.onclick = function (e) { e.preventDefault(); location.hash = 'mot/' + p.id; }; return a; }
    if (prev) pn.append(btn(prev, 'prev')); else pn.append(document.createElement('span'));
    if (next) pn.append(btn(next, 'next'));
    $('#motCrumb').textContent = cur.g + ' · ' + (idx + 1) + ' / ' + LIST.length;
  }
  /* ---------- 필요 공구 ---------- */
  function won(n) { return Number(n || 0).toLocaleString('ko-KR') + '원'; }
  function toolPrice(t) { return (t.parts || []).reduce(function (a, p) { return a + (Number(p.price) || 0); }, 0); }
  function toolCats() { var c = []; S.tools.forEach(function (t) { if (c.indexOf(t.category) < 0) c.push(t.category); }); return c; }
  var MQ = window.matchMedia('(max-width:760px)');
  if (MQ.addEventListener) MQ.addEventListener('change', function () { if (location.hash === '#tools') renderTools(); });
  var toolOpen = {};
  async function toggleCheck(t, box, row) {
    var on = !S.checks[t.id]; S.checks[t.id] = on || undefined; if (!on) delete S.checks[t.id];
    paintCheck(box, row, on); renderToolBar();
    var r = on ? await sb.from('tool_checks').insert({ tool_id: t.id }) : await sb.from('tool_checks').delete().eq('tool_id', t.id);
    if (r.error && !(on && /duplicate/i.test(r.error.message))) {
      if (on) delete S.checks[t.id]; else S.checks[t.id] = true;
      paintCheck(box, row, !on); renderToolBar(); toast('체크를 저장하지 못했어요. 다시 눌러 주세요.');
    }
  }
  function paintCheck(box, row, on) { box.setAttribute('aria-checked', on ? 'true' : 'false'); box.classList.toggle('on', !!on); if (row) row.classList.toggle('done', !!on); }
  function checkBox(t, row) {
    var b = el('button', 'tchk' + (S.checks[t.id] ? ' on' : '')); b.type = 'button'; b.setAttribute('role', 'checkbox');
    b.setAttribute('aria-checked', S.checks[t.id] ? 'true' : 'false'); b.setAttribute('aria-label', t.name + ' 구매 완료');
    b.onclick = function (e) { e.stopPropagation(); toggleCheck(t, b, row); }; return b;
  }
  function renderToolBar() {
    var bar = $('#toolBar'); if (!bar) return;
    if (!S.tools.length) { bar.hidden = true; return; }
    var done = S.tools.filter(function (t) { return S.checks[t.id]; });
    var left = S.tools.filter(function (t) { return !S.checks[t.id]; }).reduce(function (a, t) { return a + toolPrice(t); }, 0);
    bar.hidden = false; bar.textContent = '';
    var l = el('span', null, done.length + ' / ' + S.tools.length + '개 구매 완료 · 남은 금액'); var r = el('b', null, won(left));
    bar.append(l, r);
  }
  function toolLinks(t, cls) {
    var w = el('div', cls || 'tlinks');
    (t.links || []).filter(function (l) { return safeUrl(l.url) && /^https:/.test(l.url); }).forEach(function (l) { var a = el('a', 'tlink', (l.label || '구매 링크') + ' ↗'); a.href = l.url; a.target = '_blank'; a.rel = 'noopener'; a.onclick = function (e) { e.stopPropagation(); }; w.append(a); });
    return w;
  }
  function renderToolsMobile(tl, cats, admin) {
    cats.filter(function (c) { return F.tool === 'all' || F.tool === c; }).forEach(function (c) {
      var list = S.tools.filter(function (t) { return t.category === c; });
      var h = el('div', 'mcat'); h.append(el('b', null, c), el('span', null, list.length + '개 · ' + won(list.reduce(function (a, t) { return a + toolPrice(t); }, 0)))); tl.append(h);
      var box = el('div', 'mlist');
      list.forEach(function (t) {
        var row = el('div', 'mrow' + (S.checks[t.id] ? ' done' : '')); row.setAttribute('role', 'button'); row.tabIndex = 0; row.setAttribute('aria-expanded', toolOpen[t.id] ? 'true' : 'false');
        var n = el('div', 'mn'); n.append(el('b', null, t.name)); var sub = t.spec || t.note; if (sub) n.append(el('small', null, sub));
        var pr = toolPrice(t);
        row.append(checkBox(t, row), n, el('span', 'mp', pr ? won(pr) : ''), el('span', 'mar', toolOpen[t.id] ? '⌃' : '⌄'));
        var det = el('div', 'mdet'); det.hidden = !toolOpen[t.id];
        var parts = (t.parts || []).filter(function (p) { return p.name; });
        if (t.spec && t.note) det.append(el('p', 'mspec', t.spec));
        if (parts.length) { var pl = el('div', 'mparts'); pl.append(el('p', 'tcap', '기본 세팅 기준')); parts.forEach(function (p) { var d = el('div'); d.append(el('span', null, p.name), el('span', null, p.price ? won(p.price) : '')); pl.append(d); }); det.append(pl); }
        if (t.note) { var tp = el('p', 'tnote'); tp.append(el('b', null, 'TIP'), ' ' + t.note); det.append(tp); }
        if (t.shop) det.append(el('p', 'mshop', '구매처 · ' + t.shop));
        var lk = toolLinks(t); if (lk.children.length) det.append(lk);
        if (admin) { var e = el('button', 'tedit', '수정'); e.type = 'button'; e.onclick = function () { openTool(t); }; det.append(e); }
        if (!det.children.length) det.append(el('p', 'mshop', '추가 정보가 없어요.'));
        function tog() { toolOpen[t.id] = !toolOpen[t.id]; det.hidden = !toolOpen[t.id]; row.setAttribute('aria-expanded', toolOpen[t.id] ? 'true' : 'false'); row.lastChild.textContent = toolOpen[t.id] ? '⌃' : '⌄'; }
        row.onclick = tog; row.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tog(); } };
        box.append(row, det);
      });
      tl.append(box);
    });
  }
  function renderTools() {
    var admin = !!(S.profile && S.profile.is_admin);
    $('#toolAdd').hidden = !admin; $('#toolAdd').onclick = function () { openTool(null); };
    var cats = toolCats();
    if (F.tool !== 'all' && cats.indexOf(F.tool) < 0) F.tool = 'all';
    var total = S.tools.reduce(function (a, t) { return a + toolPrice(t); }, 0);
    var intro = $('#toolIntro'); intro.textContent = '';
    if (S.tools.length) {
      var box = el('div', 'tool-intro');
      box.append(el('p', null, '오랫동안 사용했던 가성비 위주의 세팅이에요. 벨트 공구 같은 건 취향에 맞게 세팅하셔도 돼요.'));
      var sum = el('div', 'tool-sum'); sum.append(el('span', null, '전체 ' + S.tools.length + '개 · 기본 세팅 합계'), el('b', null, '약 ' + won(total)));
      box.append(sum); intro.append(box);
    }
    var tc = $('#toolCat'); tc.textContent = '';
    tc.append(chip('전체', F.tool === 'all', function () { F.tool = 'all'; renderTools(); }, S.tools.length));
    cats.forEach(function (c) { tc.append(chip(c, F.tool === c, function () { F.tool = c; renderTools(); }, S.tools.filter(function (t) { return t.category === c; }).length)); });
    var tl = $('#tools'); tl.textContent = ''; renderToolBar();
    if (MQ.matches) { renderToolsMobile(tl, cats, admin); if (!S.tools.length) tl.append(el('div', 'empty', '등록된 공구가 없어요.')); return; }
    var wrap = el('div', 'ttable-wrap'), tb = el('table', 'ttable'), th = el('thead'), hr = el('tr');
    var ck = el('th', 'c-chk', '구매'); hr.append(ck); ['공구', '기본 세팅 기준', '가격', '브랜드·종류', '비고', '구매처'].forEach(function (n, i) { var c = el('th', i === 0 ? 'c-name' : (i === 2 ? 'c-price' : null), n); hr.append(c); });
    th.append(hr); tb.append(th);
    cats.filter(function (c) { return F.tool === 'all' || F.tool === c; }).forEach(function (c) {
      var list = S.tools.filter(function (t) { return t.category === c; });
      var body = el('tbody'), gr = el('tr', 'tgrow'), gc = el('td'); gc.colSpan = 7;
      var gl = el('div', 'tgl'); gl.append(el('b', null, c), el('span', null, list.length + '개 · 소계 ' + won(list.reduce(function (a, t) { return a + toolPrice(t); }, 0)))); gc.append(gl); gr.append(gc); body.append(gr);
      list.forEach(function (t) {
        var parts = (t.parts || []).length ? t.parts : [{ name: '', price: null }], n = parts.length;
        parts.forEach(function (p, k) {
          var tr = el('tr', k === n - 1 ? 'tlast' : null);
          function cell(cls, content, span) { var td = el('td', cls); if (content != null) { if (typeof content === 'string') td.textContent = content; else td.append(content); } if (span > 1) td.rowSpan = span; tr.append(td); return td; }
          if (k === 0) { var ckc = el('td', 'c-chk'); ckc.rowSpan = n; ckc.append(checkBox(t, null)); tr.append(ckc); }
          if (k === 0) {
            var nm = el('div'); nm.append(el('div', null, t.name));
            var ml = (t.links || []).filter(function (l) { return safeUrl(l.url) && /^https:/.test(l.url); });
            if (ml.length) { var mw = el('div', 'mlinks'); ml.forEach(function (l) { var a = el('a', 'tlink', (l.label || '구매') + ' ↗'); a.href = l.url; a.target = '_blank'; a.rel = 'noopener'; mw.append(a); }); nm.append(mw); }
            if (admin) { var ed = el('button', 'tedit tedit-s', '✎ 수정'); ed.type = 'button'; ed.onclick = function () { openTool(t); }; nm.append(ed); }
            cell('c-name', nm, n);
          }
          cell('c-pick', p.name || ''); cell('c-price', p.price ? won(p.price) : '');
          if (k === 0) {
            cell('c-spec', t.spec || '', n);
            cell('c-note', t.note || '', n);
            var shop = el('div', 'c-shopin'); if (t.shop) shop.append(el('span', null, t.shop));
            (t.links || []).filter(function (l) { return safeUrl(l.url) && /^https:/.test(l.url); }).forEach(function (l) { var a = el('a', 'tlink', (l.label || '구매 링크') + ' ↗'); a.href = l.url; a.target = '_blank'; a.rel = 'noopener'; shop.append(a); });
            cell('c-shop', shop, n);
          }
          body.append(tr);
        });
        if (n > 1) { var st = el('tr', 'tsub'); st.append(el('td', 'c-chk')); var sc = el('td', 'c-name'); st.append(sc); var s1 = el('td', 'c-pick', '합계'); var s2 = el('td', 'c-price', won(toolPrice(t))); st.append(s1, s2); var rest = el('td'); rest.colSpan = 3; st.append(rest); body.append(st);
          body.lastChild.previousSibling.className = ''; }
      });
      tb.append(body);
    });
    wrap.append(tb); tl.append(wrap);
    if (S.tools.length) tl.append(el('p', 'hint', '표가 화면보다 넓으면 옆으로 밀어서 보세요.'));
    if (!S.tools.length) tl.append(el('div', 'empty', '등록된 공구가 없어요.'));
  }
  var toolEditing = null;
  function openTool(t) {
    toolEditing = t; $('#tmh').textContent = t ? '공구 수정' : '공구 추가';
    var dl = $('#tmCats'); dl.textContent = ''; toolCats().forEach(function (c) { var o = el('option'); o.value = c; dl.append(o); });
    $('#tm1').value = t ? t.category : (F.tool !== 'all' ? F.tool : '');
    $('#tm2').value = t ? t.name : ''; $('#tm3').value = t ? (t.spec || '') : ''; $('#tm4').value = t ? (t.note || '') : '';
    $('#tm5').value = t ? (t.parts || []).map(function (p) { return (p.name ? p.name + ' | ' : '') + (p.price != null ? p.price : ''); }).join('\n') : '';
    $('#tm6').value = t ? (t.shop || '') : '';
    $('#tm7').value = t ? (t.links || []).map(function (l) { return (l.label || '') + ' | ' + l.url; }).join('\n') : '';
    $('#tmDel').hidden = !t; $('#tmMsg').textContent = '';
    openOv('#toolModal'); setTimeout(function () { $('#tm2').focus(); }, 50);
  }
  function parseParts(txt) {
    return String(txt || '').split('\n').map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) {
      var i = l.lastIndexOf('|'), name = i > -1 ? l.slice(0, i).trim() : '', pr = (i > -1 ? l.slice(i + 1) : l).replace(/[^0-9]/g, '');
      if (i < 0 && !/^[\d,\s원]+$/.test(l)) return { name: l, price: null };
      return { name: name, price: pr ? Number(pr) : null };
    });
  }
  function parseLinks(txt) {
    var bad = 0, out = String(txt || '').split('\n').map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) {
      var m = l.match(/https:\/\/\S+/); if (!m) { bad++; return null; }
      var lab = l.slice(0, m.index).replace(/\|/g, '').trim(); return { label: lab || '구매 링크', url: m[0] };
    }).filter(Boolean);
    return { list: out, bad: bad };
  }
  if ($('#toolForm')) {
    $('#tmCancel').onclick = function () { closeOv('#toolModal'); };
    $('#toolModal').addEventListener('click', function (e) { if (e.target === this) closeOv('#toolModal'); });
    $('#toolForm').addEventListener('submit', async function (e) {
      e.preventDefault(); var msg = $('#tmMsg'); msg.textContent = '';
      var lk = parseLinks($('#tm7').value); if (lk.bad) { msg.textContent = '링크는 https:// 로 시작하는 주소를 넣어 주세요.'; return; }
      var row = { category: $('#tm1').value.trim(), name: $('#tm2').value.trim(), spec: $('#tm3').value.trim() || null, note: $('#tm4').value.trim() || null,
        parts: parseParts($('#tm5').value), shop: $('#tm6').value.trim() || null, links: lk.list };
      if (!row.category || !row.name) { msg.textContent = '분류와 공구 이름은 꼭 넣어 주세요.'; return; }
      $('#tmSave').disabled = true; var r;
      if (toolEditing) r = await sb.from('required_tools').update(row).eq('id', toolEditing.id).select('id,category,name,spec,note,shop,links,parts,sort_order').single();
      else { row.sort_order = S.tools.reduce(function (a, t) { return Math.max(a, t.sort_order || 0); }, 0) + 1; r = await sb.from('required_tools').insert(row).select('id,category,name,spec,note,shop,links,parts,sort_order').single(); }
      $('#tmSave').disabled = false;
      if (r.error) { msg.textContent = '저장하지 못했어요: ' + r.error.message; return; }
      if (toolEditing) { var k = S.tools.indexOf(toolEditing); S.tools[k] = r.data; } else S.tools.push(r.data);
      closeOv('#toolModal'); renderTools(); renderCounts(); toast(toolEditing ? '수정했어요' : '추가했어요');
    });
    $('#tmDel').onclick = async function () {
      if (!toolEditing || !confirm('"' + toolEditing.name + '"을(를) 삭제할까요? 되돌릴 수 없어요.')) return;
      var r = await sb.from('required_tools').delete().eq('id', toolEditing.id);
      if (r.error) { $('#tmMsg').textContent = '삭제하지 못했어요: ' + r.error.message; return; }
      S.tools = S.tools.filter(function (t) { return t !== toolEditing; }); closeOv('#toolModal'); renderTools(); renderCounts(); toast('삭제했어요');
    };
  }
  /* ---------- 매뉴얼·공구 ---------- */
  function renderManuals() {
    var m = $('#mans'); m.textContent = '';
    var lastG = null, pinned = S.manuals.filter(function (x) { return x.sort_order < 0; }), others = S.manuals.filter(function (x) { return x.sort_order >= 0; });
    function manCard(x) { var a = el('a', 'man'); a.href = '#manual-' + x.id; var aud = x.audience && x.audience.length ? x.audience : null;
      if (aud) a.append(el('span', 'tag warn', aud.indexOf('partner') > -1 ? '협력점 전용' : '일부 공개'));
      a.append(el('h3', null, x.title), el('p', null, String(x.content || '').split('\n')[0].slice(0, 80))); return a; }
    myMotParts().forEach(function (p, i) {
      if (p.g !== lastG) { lastG = p.g; m.append(el('h3', 'mangrp', p.g)); if (i === 0) pinned.forEach(function (x) { m.append(manCard(x)); }); }
      var a = el('a', 'man'); a.href = '#mot/' + p.id;
      a.append(el('span', 'tag ' + (i < 8 ? 'ok' : ''), i < 8 ? 'MOT 필수' : 'MOT'), el('h3', null, p.t), el('p', null, p.d)); m.append(a);
    });
    if (others.length) m.append(el('h3', 'mangrp', '기타 매뉴얼'));
    others.forEach(function (x) { m.append(manCard(x)); });
  }
  function renderManual(id) {
    var d = $('#mandetail'); d.textContent = '';
    var back = el('button', 'back', '← 작업매뉴얼 목록'); back.type = 'button'; back.onclick = function () { location.hash = 'manuals'; };
    var x = S.manuals.find(function (m) { return m.id === id; });
    if (!x) { d.append(back, el('div', 'empty', '매뉴얼을 찾을 수 없어요.')); return; }
    var c = el('article', 'card'); c.append(el('h1', null, x.title), el('p', 'hint', '수정 ' + fullDate(x.updated_at)), el('div', 'post-body', x.content || ''));
    if (S.profile && S.profile.is_admin) {
      var row = el('div', 'row-end'), del = el('button', 'btn line sm', '삭제'); del.type = 'button';
      del.onclick = async function () { if (del.dataset.c !== '1') { del.dataset.c = '1'; del.textContent = '한 번 더 누르면 삭제'; return; } var r = await sb.from('manuals').delete().eq('id', x.id); if (r.error) { toast('삭제하지 못했어요.'); return; } S.manuals = S.manuals.filter(function (m) { return m.id !== x.id; }); renderCounts(); location.hash = 'manuals'; };
      row.append(del); c.append(row);
    }
    d.append(back, c);
  }

  /* ---------- 에러코드 ---------- */
  // 코드 비교용 정규화: "CH 04", "ch-4", "CH04" → "ch4"
  function codeKey(s) {
    var t = String(s || '').toLowerCase().replace(/[\s\-_]/g, '');
    t = t.replace(/^ch(?=\d)/, '');
    var m = t.match(/^([a-z]*)0*(\d+)([a-z]*)$/);
    return m ? m[1] + m[2] + m[3] : t;
  }
  function looksLikeCode(q) { return /^[a-z]{0,3}[\s\-]?\d{1,4}[a-z]{0,2}$/i.test(q.trim()) || /^[a-z0-9]{2,3}$/i.test(q.trim()); }
  var postTok = {};
  function tokensOf(p) {
    if (postTok[p.id]) return postTok[p.id];
    var txt = [p.title, p.issue, p.content].join(' ').toLowerCase(), set = {};
    var re = /(^|[^a-z0-9])([a-z]{0,3})[\s\-]?0*(\d{1,4})([a-z]{0,2})(?![a-z0-9])/g, m;
    while ((m = re.exec(txt))) { set[m[2] + m[3] + m[4]] = 1; if (m[2] === 'ch') set[m[3] + m[4]] = 1; re.lastIndex = m.index + m[0].length; }
    var re2 = /(^|[^a-z0-9])([a-z]{2,3})(?![a-z0-9])/g;
    while ((m = re2.exec(txt))) set[m[2]] = 1;
    return (postTok[p.id] = set);
  }
  function postsWithCode(code) { var k = codeKey(code); if (!k) return []; return S.posts.filter(function (p) { return tokensOf(p)[k]; }); }
  var BRANDS = { '에어컨': ['삼성', 'LG', '캐리어', '위니아', '대유위니아', '센추리', '미디어', '하이얼', '파세코', '신우공조', '에이피', '아이신', '도시바', '미쓰비시', '히타치', '산요', '얀마'], '세탁기': ['삼성', 'LG', '위니아', '대우'] };
  var BCOLOR = { '삼성': '#1428A0', 'LG': '#A50034', '캐리어': '#0033A0', '위니아': '#00205B', '대유위니아': '#00205B', '센추리': '#1D4F91', '미디어': '#00A0E9', '하이얼': '#005AAB', '파세코': '#2D3E8C', '신우공조': '#2B3F8F', '에이피': '#2E7D32', '아이신': '#1E3A8A', '도시바': '#E60012', '미쓰비시': '#E60012', '히타치': '#333333', '산요': '#D7000F', '얀마': '#D7000F', '대우': '#00539B' };
  F.edev = '에어컨';
  function setupErrorSelects() {
    var bs = [], ds = []; S.codes.forEach(function (c) { if (bs.indexOf(c.manufacturer) < 0) bs.push(c.manufacturer); if (ds.indexOf(c.device_type) < 0) ds.push(c.device_type); });
    [['#ecMfr', bs], ['#ecDev', ds]].forEach(function (p) { var d = $(p[0]); d.textContent = ''; p[1].forEach(function (v) { d.append(new Option(v)); }); });
  }
  function renderErrors(brand) {
    $('#ebrands').hidden = !!brand; $('#ebrandView').hidden = !brand;
    if (!brand) { renderBrandGrid(); return; }
    F.ebrand = brand; F.ecat = F.ecat || '전체';
    $('#etitle').textContent = (brand === '전체' ? '전체 제조사' : brand) + ' ' + F.edev + ' 에러코드';
    var base = codesOf(brand, null), types = [];
    base.forEach(function (c) { (c.product_types || []).forEach(function (t) { if (types.indexOf(t) < 0) types.push(t); }); });
    var sel = $('#etype'), keep = sel.value; sel.textContent = ''; sel.append(new Option('전체 형태', ''));
    types.sort().forEach(function (t) { sel.append(new Option(t, t)); }); sel.value = types.indexOf(keep) > -1 ? keep : '';
    var wash = F.edev === '세탁기', tc = $('#etchips'); tc.textContent = '';
    $('#ecode').placeholder = wash ? '예: OE, 4C, 배수, 도어' : '예: E101, 통신, 팬';
    $('#etype').parentNode.hidden = wash || types.length < 2;
    tc.hidden = !wash || types.length < 2;
    if (wash && types.length > 1) {
      var order = ['드럼', '통돌이']; types.sort(function (a, b) { return (order.indexOf(a) + 1 || 9) - (order.indexOf(b) + 1 || 9); });
      [''].concat(types).forEach(function (t) {
        var n = t ? base.filter(function (c) { return (c.product_types || []).indexOf(t) > -1; }).length : base.length;
        tc.append(chip(t || '전체', sel.value === t, function () { sel.value = t; tc.querySelectorAll('.chip').forEach(function (x, i) { x.setAttribute('aria-pressed', String(i === ([''].concat(types)).indexOf(t))); }); renderCodes(); }, n));
      });
    }
    $('#eled').hidden = !ledsOf(brand).length;
    if (!F.ekeep) $('#ecode').value = ''; F.ekeep = false;
    renderCodes();
  }
  function codesOf(brand, type) { return S.codes.filter(function (c) { return c.device_type === F.edev && (brand === '전체' || c.manufacturer === brand) && (!type || (c.product_types || []).indexOf(type) > -1); }); }
  function ledsOf(brand) { return (S.leds || []).filter(function (g) { return g.device_type === F.edev && (brand === '전체' || g.manufacturer === brand); }); }
  function renderBrandGrid() {
    var dv = $('#edev'); dv.textContent = '';
    Object.keys(BRANDS).forEach(function (d) { dv.append(chip(d, F.edev === d, function () { F.edev = d; renderBrandGrid(); }, S.codes.filter(function (c) { return c.device_type === d; }).length)); });
    var g = $('#ebrandGrid'); g.textContent = '';
    var list = BRANDS[F.edev].slice(); S.codes.forEach(function (c) { if (c.device_type === F.edev && list.indexOf(c.manufacturer) < 0) list.push(c.manufacturer); });
    list.forEach(function (b) {
      var n = codesOf(b, null).length, l = ledsOf(b).length;
      var a = el('a', 'mfr' + (n || l ? '' : ' soon')); a.href = '#errors/' + encodeURIComponent(b);
      var mk = el('span', 'mark', b.slice(0, b === 'LG' ? 2 : 1)); mk.style.background = BCOLOR[b] || 'var(--navy)';
      a.append(mk, el('b', null, b), el('span', 'cnt', n ? n + '개 코드' + (l ? ' · LED ' + l : '') : '준비 중'));
      g.append(a);
    });
  }
  function solDd(t) {
    var dd = el('dd'), parts = String(t || '-').split(/\n?▶ 수리 점검:\s*/);
    dd.append(el('span', null, parts[0]));
    if (parts[1]) { var r = el('div', 'repair'); r.append(el('b', null, '수리 점검'), el('span', null, parts[1])); dd.append(r); }
    return dd;
  }
  function codeCard(c) {
    var k = el('article', 'code'); var hd = el('div', 'hd'); hd.append(el('b', null, c.code), el('span', 'tag', c.manufacturer + ' ' + c.device_type)); if (c.device_type === '세탁기' && c.product_types && c.product_types.length) hd.append(el('span', 'tag ptype' + (c.product_types.length === 1 ? ' only' : ''), c.product_types.length === 1 ? c.product_types[0] + ' 전용' : c.product_types.join('·'))); if (c.category) hd.append(el('span', 'tag', c.category)); if (c.tech_tip) hd.append(el('span', 'tag tip', 'Tip'));
    var rel = postsWithCode(c.code);
    if (rel.length) { var a = el('a', 'rel', '현장 사례 ' + rel.length + '건'); a.href = rel.length === 1 ? '#post-' + rel[0].id : '#errors'; if (rel.length > 1) a.onclick = function (e) { e.preventDefault(); $('#ecode').value = c.code; renderCodes(); setTimeout(function () { var r = $('#erel'); if (!r.hidden) r.scrollIntoView({ behavior: 'smooth' }); }, 50); }; hd.append(a); }
    var dl = el('dl'); dl.append(el('dt', null, '원인'), el('dd', null, c.cause || '-'), el('dt', null, '조치'), solDd(c.solution)); if (c.tech_tip) dl.append(el('dt', null, '현장'), el('dd', 'tipdd', c.tech_tip.replace(/^\[현장\]\s*/, ''))); k.append(hd, dl);
    if (S.profile && S.profile.is_admin) {
      var acts = el('div', 'acts'), ed = el('button', 'btn line sm', '수정'), del = el('button', 'btn line sm', '삭제'); ed.type = del.type = 'button';
      ed.onclick = function () {
        var t1 = el('textarea'), t2 = el('textarea'); t1.rows = 2; t2.rows = 3; t1.value = c.cause || ''; t2.value = c.solution || ''; t1.setAttribute('aria-label', '원인'); t2.setAttribute('aria-label', '조치');
        var nd = el('dl'); var d1 = el('dd'), d2 = el('dd'); d1.append(t1); d2.append(t2); nd.append(el('dt', null, '원인'), d1, el('dt', null, '조치'), d2); dl.replaceWith(nd); dl = nd;
        acts.textContent = ''; var sv = el('button', 'btn sm', '저장'), cn = el('button', 'btn line sm', '취소'); sv.type = cn.type = 'button';
        cn.onclick = function () { k.replaceWith(codeCard(c)); };
        sv.onclick = async function () { sv.disabled = true; var r = await sb.from('error_codes').update({ cause: t1.value.trim(), solution: t2.value.trim() }).eq('id', c.id); if (r.error) { toast('저장하지 못했어요.'); sv.disabled = false; return; } c.cause = t1.value.trim(); c.solution = t2.value.trim(); k.replaceWith(codeCard(c)); toast('수정했어요'); };
        acts.append(cn, sv);
      };
      del.onclick = async function () {
        if (del.dataset.c !== '1') { del.dataset.c = '1'; del.textContent = '한 번 더 누르면 삭제'; return; }
        var r = await sb.from('error_codes').delete().eq('id', c.id); if (r.error) { toast('삭제하지 못했어요.'); return; }
        S.codes = S.codes.filter(function (x) { return x.id !== c.id; }); renderCounts(); k.remove(); toast('삭제했어요');
      };
      acts.append(ed, del); k.append(acts);
    }
    return k;
  }
  var CAT_ORDER = ['센서', '통신·설정', '팬·모터', '압축기', '냉매·압력', '전원·회로', '배수·물', '정상·안내', '기타'];
  function renderCodes(more) {
    if (!more) F.ecap = 60;
    var brand = F.ebrand || '전체', type = $('#etype').value, q = $('#ecode').value.trim(), r = $('#eres'), rl = $('#erel'); r.textContent = ''; rl.textContent = ''; rl.hidden = true;
    var base = codesOf(brand, type);
    var cats = {}; base.forEach(function (c) { var k = c.category || '기타'; cats[k] = (cats[k] || 0) + 1; });
    var cc = $('#ecat'); cc.textContent = '';
    if (!cats[F.ecat] && F.ecat !== '전체' && F.ecat !== 'tip') F.ecat = '전체';
    cc.append(chip('전체', F.ecat === '전체', function () { F.ecat = '전체'; renderCodes(); }, base.length));
    var tips = base.filter(function (c) { return c.tech_tip; }).length;
    if (tips) cc.append(chip('현장 팁', F.ecat === 'tip', function () { F.ecat = 'tip'; renderCodes(); }, tips));
    CAT_ORDER.forEach(function (k) { if (cats[k]) cc.append(chip(k, F.ecat === k, function () { F.ecat = k; renderCodes(); }, cats[k])); });
    if (F.ecat === 'tip') base = base.filter(function (c) { return c.tech_tip; });
    else if (F.ecat !== '전체') base = base.filter(function (c) { return (c.category || '기타') === F.ecat; });
    var qk = codeKey(q);
    function exact(c) { return String(c.code).split(/[·,\/]/).some(function (p) { return codeKey(p.replace(/\(.*?\)/g, '')) === qk; }); }
    var rows = q ? base.filter(exact) : [];
    var partial = q ? base.filter(function (c) { return !exact(c) && (has(c.code, q) || has(c.cause, q) || has(c.solution, q) || has(c.tech_tip, q)); }) : base;
    rows = rows.concat(partial);
    var rel = [];
    if (q && looksLikeCode(q)) rel = postsWithCode(q);
    $('#ecount').textContent = (q ? '"' + q + '" ' : '') + '검색 결과 ' + rows.length + '건' + (rel.length ? ' · 현장 사례 ' + rel.length + '건' : '');
    if (!S.codes.length || !codesOf(brand, null).length) { r.append(el('div', 'empty', '아직 등록된 코드가 없어요.' + (ledsOf(brand).length ? ' LED 진단표는 볼 수 있어요.' : ''))); return; }
    if (!rows.length) r.append(el('div', 'empty', rel.length ? '"' + q + '"는 코드표에 없어요. 대신 현장 사례를 확인해 보세요.' : '"' + q + '" 코드를 찾지 못했어요. 숫자만 넣어보거나 증상 단어로 찾아보세요.'));
    rows.slice(0, F.ecap).forEach(function (c) { r.append(codeCard(c)); });
    if (rows.length > F.ecap) { var m = el('button', 'btn line more', '더 보기 (' + (rows.length - F.ecap) + '개 남음)'); m.type = 'button'; m.onclick = function () { F.ecap += 60; renderCodes(true); }; r.append(m); }
    if (rel.length) { rl.hidden = false; rl.append(el('h2', 'rel-h', 'AS·작업 팁에 올라온 "' + q + '" 사례 ' + rel.length + '건')); rel.forEach(function (x) { rl.append(postCard(x)); }); }
  }
  $('#ecode').addEventListener('input', function () { clearTimeout(this._t); this._t = setTimeout(function () { renderCodes(); }, 250); });
  $('#etype').addEventListener('change', function () { renderCodes(); });
  $('#eback').onclick = function () { location.hash = 'errors'; };

  /* LED 진단 */
  var LEDSYM = { B: ['◐', '깜박임'], O: ['●', '켜짐'], A: ['◑', '번갈아 깜박임'], '-': ['–', '꺼짐'] };
  function openLed() { openOv('#ledModal'); ledList(true); }
  function ledList(fromNav) {
    if (!fromNav && F.ledView === 'table' && history.state && history.state.sub) { history.back(); return; }
    F.ledView = 'list'; blinkTok++;
    var b = $('#ledBody'); b.textContent = ''; $('#ledTitle').textContent = 'LED 타입 선택';
    var gs = ledsOf(F.ebrand || '전체');
    if (gs.length && gs.every(function (g) { return safeUrl(g.image); })) {
      $('#ledTitle').textContent = 'LED 진단';
      gs.forEach(function (g) { var img = safeUrl(g.image); b.append(el('h3', 'led-cap', g.title)); var z = el('a', 'led-img'); z.href = img; z.target = '_blank'; z.rel = 'noopener'; var zi = el('img'); zi.loading = 'lazy'; zi.src = img; zi.alt = g.title + ' LED 점검표'; z.append(zi); b.append(z); });
      b.append(el('p', 'hint', '사진을 누르면 새 창에서 크게 열려요. 두 손가락으로 확대해서 보세요.'));
      return;
    }
    var list = el('div', 'led-list');
    gs.forEach(function (g) { var x = el('button', 'led-item'); x.type = 'button'; x.append(el('span', null, g.title), el('span', 'go', '›')); x.onclick = function () { ledTable(g); }; list.append(x); });
    b.append(list, el('p', 'hint', '실내기 표시부에 숫자 대신 램프만 있는 모델은 램프 깜박임으로 에러를 확인해요.'));
  }
  function ledTable(g) {
    if (F.ledView !== 'table') history.pushState({ ov: '#ledModal', sub: 'table' }, ''); F.ledView = 'table';
    var b = $('#ledBody'); b.textContent = ''; $('#ledTitle').textContent = g.title;
    var back = el('button', 'back', '← LED 타입 목록'); back.type = 'button'; back.onclick = function () { ledList(); };
    if ((g.rows || [])[0] && g.rows[0].digit) { ledHowto(g, b, back); return; }
    var img = safeUrl(g.image);
    if (img) { var z = el('a', 'led-img'); z.href = img; z.target = '_blank'; z.rel = 'noopener'; var zi = el('img'); zi.src = img; zi.alt = g.title + ' LED 점검표'; z.append(zi); b.append(back, z, el('p', 'hint', '표를 누르면 새 창에서 열려요. 두 손가락으로 확대해서 보세요.')); if (g.note) b.append(el('p', 'hint', g.note)); return; }
    var leg = el('div', 'led-leg'); [['B', '깜박임'], ['O', '켜짐'], ['A', '번갈아 깜박임'], ['off', '꺼짐']].forEach(function (x) { var i = el('span'); i.append(el('span', 'lp s' + x[0]), x[1]); leg.append(i); });
    var list = el('div', 'led-cards');
    (g.rows || []).forEach(function (r0) {
      var c = el('div', 'led-card');
      var strip = el('div', 'led-strip'); strip.style.gridTemplateColumns = 'repeat(' + g.leds.length + ',minmax(0,1fr))';
      var altI = 0;
      g.leds.forEach(function (name, i) {
        var s0 = (r0.p || [])[i] || '-', cell = el('div', 'led-cell');
        var lp = el('span', 'lp s' + (s0 === '-' ? 'off' : s0)); if (s0 === 'A') { lp.classList.add(altI++ % 2 ? 'alt2' : 'alt1'); }
        lp.setAttribute('aria-label', name + ' ' + (LEDSYM[s0] || LEDSYM['-'])[1]);
        cell.append(lp, el('span', 'lname', name), el('span', 'lstate s' + (s0 === '-' ? 'off' : s0), s0 === '-' ? '' : (LEDSYM[s0] || LEDSYM['-'])[1].replace('번갈아 깜박임', '번갈아'))); strip.append(cell);
      });
      var body = el('div', 'led-body'); body.append(el('b', null, r0.desc)); if (r0.act) body.append(el('span', 'hint', r0.act));
      var cd = el('div', 'codes'); String(r0.codes || '').split(/\s+/).filter(Boolean).forEach(function (k) { var a = el('button', 'ctag', k); a.type = 'button'; a.onclick = function () { closeOv('#ledModal', 'keep'); if (history.state && history.state.ov) history.replaceState(null, ''); $('#ecode').value = k; renderCodes(); }; cd.append(a); });
      if (cd.children.length) body.append(cd);
      c.append(strip, body); list.append(c);
    });
    b.append(back, leg, list); if (g.note) b.append(el('p', 'hint', g.note)); if (g.source) b.append(el('p', 'hint', '출처: ' + g.source));
  }
  function ledHowto(g, b, back) {
    var t = el('table', 'led-table howto'), thead = el('thead'), hr = el('tr');
    (g.leds || ['자리', '램프', '점멸 간격']).forEach(function (n) { hr.append(el('th', null, n)); }); thead.append(hr); t.append(thead);
    var tb = el('tbody');
    g.rows.forEach(function (r0) { var tr = el('tr'); tr.append(el('td', 'ld', r0.digit)); var td = el('td'); td.append(el('span', 'lampdot ' + (r0.color || 'green')), ' ' + r0.lamp); tr.append(td, el('td', null, r0.sec)); tb.append(tr); });
    t.append(tb); var wrap = el('div', 'led-wrap'); wrap.append(t);
    var how = el('div', 'howto-note'); String(g.note || '').split('\n').forEach(function (line) { if (line.trim()) how.append(el('p', /^예\)/.test(line.trim()) ? 'ex' : null, line.trim())); });
    var tip = el('p', 'hint', '깜박임 횟수로 코드 번호를 읽은 다음, 위 검색창에 CH 번호를 넣어 원인과 조치를 확인하세요.');
    var exw = el('div', 'ex-wrap'); exw.append(el('h3', null, '깜박임 예시 (자동 반복)'));
    b.append(back, exw, wrap, how, tip); if (g.source) b.append(el('p', 'hint', '출처: ' + g.source));
    var tok = ++blinkTok;
    [1, 23, 211].forEach(function (n) { runExample(exw, g, n, tok); });
  }
  function runExample(parent, g, n, tok) {
    var PLACE = { '백의 자리': 100, '십의 자리': 10, '일의 자리': 1 };
    var multi = /4개/.test(g.title);
    var card = el('div', 'ex-card'), head = el('div', 'ex-head'), lamps = el('div', 'lamps'), st = el('p', 'blink-step');
    head.append(el('b', null, 'CH' + (n < 10 ? '0' : '') + n));
    var L = {}, names = [];
    g.rows.forEach(function (r) { var key = multi ? r.lamp : 'one'; if (!L[key]) { var w = el('div', 'lampw'), l = el('span', 'lamp'); w.append(l, el('span', null, multi ? r.lamp.replace(/\s*\(.*\)/, '') : '표시등')); lamps.append(w); L[key] = l; names.push(key); } });
    var seq = [];
    g.rows.forEach(function (r) { var pl = PLACE[r.digit] || 1, d = Math.floor(n / pl) % 10; if (d > 0) seq.push({ l: multi ? r.lamp : 'one', color: r.color || 'green', cnt: d, ms: Math.round(parseFloat(r.sec) * 1000) || 500, label: r.digit + ' ' + d + '번 (' + r.sec + ' 간격)' }); });
    var desc = seq.map(function (q) { return q.label.replace(/ \(.*\)/, ''); }).join(' → ');
    head.append(el('span', 'hint', desc));
    card.append(head, lamps, st); parent.append(card);
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    (async function () {
      while (tok === blinkTok && document.body.contains(card)) {
        for (var i = 0; i < seq.length; i++) {
          var q = seq[i], lamp = L[q.l]; st.textContent = q.label;
          for (var c = 0; c < q.cnt; c++) {
            if (tok !== blinkTok) return;
            lamp.className = 'lamp ' + q.color + ' lit'; await wait(Math.max(120, q.ms / 2));
            lamp.className = 'lamp'; await wait(Math.max(120, q.ms / 2));
          }
          await wait(1000);
        }
        st.textContent = '꺼짐 → 처음부터 반복'; await wait(1500);
      }
    })();
  }
  var blinkTok = 0;
  function playBlink(g, r0, box) {
    var tok = ++blinkTok, one = /1개/.test(g.title);
    var n1 = parseInt(r0.p[0], 10) || 0, n10 = parseInt(r0.p[1], 10) || 0;
    box.textContent = '';
    var lamps = el('div', 'lamps'), L = [];
    (one ? [['red', '표시 램프']] : [['red', '운전'], ['green', '필터']]).forEach(function (x) { var w = el('div', 'lampw'); var l = el('span', 'lamp ' + x[0]); w.append(l, el('span', null, x[1])); lamps.append(w); L.push(l); });
    var cap = el('p', 'blink-cap'), code = 'CH' + (n10 * 10 + n1 < 10 ? '0' : '') + (n10 * 10 + n1);
    cap.textContent = one ? '빠르게(0.3초) ' + n1 + '번 → 천천히(0.8초) ' + n10 + '번 = ' + code : '운전 ' + n1 + '번 → 필터 ' + n10 + '번 = ' + code;
    var st = el('p', 'blink-step');
    box.append(lamps, cap, st);
    var seq = one ? [[0, n1, 150, 150, '일의 자리'], [0, n10, 400, 400, '십의 자리']] : [[0, n1, 250, 250, '일의 자리 (운전)'], [1, n10, 250, 250, '십의 자리 (필터)']];
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    (async function loop() {
      while (tok === blinkTok && document.body.contains(box)) {
        for (var k = 0; k < seq.length; k++) {
          var q = seq[k]; st.textContent = q[4] + ' · ' + q[1] + '번';
          for (var c = 0; c < q[1]; c++) { if (tok !== blinkTok) return; L[q[0]].classList.add('lit'); await wait(q[2]); L[q[0]].classList.remove('lit'); await wait(q[3]); }
          await wait(900);
        }
        st.textContent = '반복'; await wait(1300);
      }
    })();
  }
  $('#eled').onclick = openLed;
  $('#ledClose').onclick = function () { closeOv('#ledModal'); };
  $('#ledModal').addEventListener('click', function (e) { if (e.target === this) closeOv('#ledModal'); });

  /* 관리자: 에러코드 일괄 등록 */
  function parseCodes() {
    var out = {}, order = [];
    $('#ec3').value.split(/\r?\n/).forEach(function (line) {
      if (!line.trim()) return;
      var cols = line.indexOf('\t') > -1 ? line.split('\t') : line.split('|');
      cols = cols.map(function (x) { return x.trim().replace(/^"|"$/g, ''); });
      var code = cols[0]; if (!code || code.length > 20 || /^(코드|에러코드|code)$/i.test(code)) return;
      var k = codeKey(code); if (!out[k]) order.push(k);
      out[k] = { code: code.toUpperCase(), cause: cols[1] || '', solution: cols.slice(2).filter(Boolean).join(' / ') };
    });
    return order.map(function (k) { return out[k]; });
  }
  function existingMap(mfr, dev) { var m = {}; S.codes.forEach(function (c) { if (c.manufacturer === mfr && c.device_type === dev) m[codeKey(c.code)] = c; }); return m; }
  function previewCodes() {
    var list = parseCodes(), mfr = $('#ec1').value.trim(), dev = $('#ec2').value.trim();
    if (!list.length) { $('#ecPrev').textContent = ''; return; }
    var ex = existingMap(mfr, dev), dup = list.filter(function (x) { return ex[codeKey(x.code)]; }).length;
    $('#ecPrev').textContent = list.length + '개 인식 · 새 코드 ' + (list.length - dup) + '개' + (dup ? ' · 이미 있는 코드 ' + dup + '개' : '') + (list[0] ? ' (예: ' + list[0].code + ' — ' + (list[0].cause || '원인 없음') + ')' : '');
  }
  ['#ec1', '#ec2', '#ec3'].forEach(function (s) { $(s).addEventListener('input', previewCodes); });
  $('#ecForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    var mfr = $('#ec1').value.trim(), dev = $('#ec2').value.trim(), list = parseCodes(), over = $('#ec4').checked, msg = $('#ecMsg'), btn = $('#ecBtn');
    msg.className = 'err';
    if (!list.length) { msg.textContent = '인식된 코드가 없어요. 코드 · 원인 · 조치 순서로 붙여넣어 주세요.'; return; }
    btn.disabled = true; msg.textContent = '저장 중…';
    var ex = existingMap(mfr, dev), maxSort = S.codes.reduce(function (m, c) { return Math.max(m, c.sort_order || 0); }, 0);
    var ins = [], upd = [], skip = 0;
    list.forEach(function (x) { var old = ex[codeKey(x.code)]; if (!old) ins.push({ manufacturer: mfr, device_type: dev, code: x.code, cause: x.cause, solution: x.solution, sort_order: ++maxSort }); else if (over) upd.push({ id: old.id, cause: x.cause, solution: x.solution }); else skip++; });
    try {
      for (var i = 0; i < ins.length; i += 200) { var r = await sb.from('error_codes').insert(ins.slice(i, i + 200)); if (r.error) throw r.error; }
      for (var j = 0; j < upd.length; j += 10) { var rs = await Promise.all(upd.slice(j, j + 10).map(function (u) { return sb.from('error_codes').update({ cause: u.cause, solution: u.solution }).eq('id', u.id); })); rs.forEach(function (x) { if (x.error) throw x.error; }); }
      var re = await fetchCodes();
      if (!re.error) S.codes = re.data || [];
      setupErrorSelects(); renderCounts();
      msg.className = 'err ok'; msg.textContent = mfr + ' ' + dev + ': 새로 ' + ins.length + '개' + (upd.length ? ' · 덮어쓰기 ' + upd.length + '개' : '') + (skip ? ' · 이미 있어서 건너뜀 ' + skip + '개' : '') + ' 저장했어요.';
      $('#ec3').value = ''; $('#ecPrev').textContent = '';
    } catch (err) { msg.textContent = '저장 중 문제가 생겼어요. 일부만 저장됐을 수 있으니 에러코드 화면에서 확인해 주세요.'; }
    btn.disabled = false;
  });

  /* ---------- 통합검색 ---------- */
  function globalSearch(q) {
    q = q.trim(); if (!q) return;
    $('#sh').textContent = '"' + q + '" 검색 결과'; var r = $('#sres'); r.textContent = '';
    var ms = S.models.filter(function (m) { var b = brandOf(m), g = groupOf(b); return has([m.name, m.spec, b.name, g.name].join(' '), q); });
    var ps = S.posts.filter(function (p) { return has([p.title, p.issue, p.content, p.model].join(' '), q); });
    var mans = S.manuals.filter(function (x) { return has(x.title + ' ' + x.content, q); });
    var cs = S.codes.filter(function (c) { return has(c.code, q) || has(c.cause, q); });
    function sec(t, n) { r.append(el('h2', 'hint', t + ' ' + n + '건')); }
    if (ms.length) { sec('분해조립', ms.length); var g = el('div', 'models'); ms.forEach(function (m) { g.append(modelCard(m)); }); r.append(g); }
    if (ps.length) { sec('AS·작업 팁', ps.length); ps.slice(0, 20).forEach(function (p) { r.append(postCard(p)); }); }
    if (mans.length) { sec('작업매뉴얼', mans.length); mans.forEach(function (x) { var a = el('a', 'man'); a.href = '#manual-' + x.id; a.append(el('h3', null, x.title)); r.append(a); }); }
    if (cs.length) { sec('에러코드', cs.length); cs.slice(0, 10).forEach(function (c) { r.append(codeCard(c)); }); if (cs.length > 10) { var a = el('a', 'btn line more', '에러코드에서 전체 보기'); a.href = '#errors/' + encodeURIComponent('전체'); a.onclick = function () { $('#ecode').value = q; F.ekeep = true; }; r.append(a); } }
    if (!r.children.length) r.append(el('div', 'empty', '검색 결과가 없어요. 다른 단어로 찾아보세요.'));
    if (location.hash !== '#search') location.hash = 'search'; else route();
  }
  $('#gq').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); globalSearch(this.value); this.blur(); } });

  /* ---------- 관리자 ---------- */
  var RL = { employee: '직원', partner: '협력점', trainee: '교육생' }, CL = { ac: '에어컨', washer: '세탁기' };
  function presetOf(v) { var role = v.indexOf('trainee') === 0 ? 'trainee' : v, courses = v === 'trainee_ac' ? ['ac'] : v === 'trainee_washer' ? ['washer'] : v === 'trainee_all' ? ['ac', 'washer'] : []; return { role: role, courses: courses, perms: PRESET[v] || [] }; }
  function permBoxes(box, on, prefix) {
    box.textContent = '';
    PERMS.forEach(function (p) { var l = el('label', 'check'); var i = el('input'); i.type = 'checkbox'; i.value = p[0]; i.id = prefix + p[0]; i.checked = on.indexOf(p[0]) > -1; l.append(i, ' ' + p[1]); box.append(l); });
  }
  function readBoxes(box) { return Array.prototype.filter.call(box.querySelectorAll('input[type=checkbox]'), function (i) { return i.checked; }).map(function (i) { return i.value; }); }
  permBoxes($('#a6'), PRESET.employee, 'a6_');
  $('#a4').addEventListener('change', function () { permBoxes($('#a6'), presetOf(this.value).perms, 'a6_'); });
  $('#accForm').addEventListener('submit', async function (e) {
    e.preventDefault(); var msg = $('#accMsg'); msg.className = 'err';
    var ps = presetOf($('#a4').value), perms = readBoxes($('#a6'));
    if (!perms.length) { msg.textContent = '볼 수 있는 메뉴를 하나 이상 체크해 주세요.'; return; }
    msg.textContent = '만드는 중…';
    var r = await sb.functions.invoke('create-account', { body: { id: $('#a1').value.trim(), display_name: $('#a2').value.trim(), password: $('#a3').value, role: ps.role, courses: ps.courses, perms: perms } });
    var data = r.data || {};
    if (r.error || data.error) {
      var m = data.error; if (!m && r.error && r.error.context && r.error.context.json) { try { m = (await r.error.context.json()).error; } catch (x) {} }
      msg.textContent = m || '계정을 만들지 못했어요.'; return;
    }
    msg.className = 'err ok'; msg.textContent = data.display_name + ' (' + data.id + ') · ' + (RL[data.role] || '') + ' 계정을 만들었어요.';
    this.reset(); permBoxes($('#a6'), PRESET.employee, 'a6_'); loadAccounts();
  });
  function roleLabel(a) { if (a.is_admin) return '관리자'; var t = RL[a.role] || a.role || ''; if (a.role === 'trainee' && (a.courses || []).length) t += ' · ' + (a.courses.length > 1 ? '종합반' : CL[a.courses[0]] + ' 단과반'); return t; }
  function presetKey(a) { if (a.role === 'trainee') { var c = a.courses || []; return c.length > 1 ? 'trainee_all' : c[0] === 'washer' ? 'trainee_washer' : 'trainee_ac'; } return a.role === 'partner' ? 'partner' : 'employee'; }
  async function loadAccounts() {
    var box = $('#accList'); if (!box) return; box.textContent = ''; box.append(el('div', 'loading', '불러오는 중…'));
    var r = await sb.rpc('admin_list_accounts'); box.textContent = '';
    if (r.error) { box.append(el('div', 'empty', '계정 목록을 불러오지 못했어요.')); return; }
    (r.data || []).forEach(function (a) {
      var row = el('div', 'acc');
      var top = el('div', 'acc-top'); var who = el('div'); who.append(el('b', null, a.display_name || a.login_id), el('span', 'hint', ' ' + a.login_id));
      top.append(who, el('span', 'tag ' + (a.is_admin ? 'ok' : a.role === 'partner' ? 'warn' : ''), roleLabel(a)));
      row.append(top);
      var chips = el('div', 'acc-perms');
      if (a.is_admin) chips.append(el('span', 'pchip', '전체 + 관리자'));
      else (a.perms || []).forEach(function (k) { var p = PERMS.find(function (x) { return x[0] === k; }); if (p) chips.append(el('span', 'pchip', p[1])); });
      if (!a.is_admin && !(a.perms || []).length) chips.append(el('span', 'pchip off', '볼 수 있는 메뉴 없음'));
      row.append(chips);
      if (!a.is_admin) {
        var ed = el('button', 'tedit', '권한 수정'); ed.type = 'button'; row.append(ed);
        ed.onclick = function () {
          if (row.querySelector('.acc-edit')) return;
          var f = el('div', 'acc-edit');
          var sel = el('select'); [['employee', '직원'], ['partner', '협력점'], ['trainee_ac', '교육생 · 에어컨 단과반'], ['trainee_washer', '교육생 · 세탁기 단과반'], ['trainee_all', '교육생 · 종합반']].forEach(function (o) { var op = el('option', null, o[1]); op.value = o[0]; sel.append(op); });
          sel.value = presetKey(a);
          var pb = el('div', 'perms'); permBoxes(pb, a.perms || [], 'p_' + a.id + '_');
          sel.onchange = function () { permBoxes(pb, presetOf(sel.value).perms, 'p_' + a.id + '_'); };
          var save = el('button', 'btn', '저장'); save.type = 'button'; var cancel = el('button', 'btn line', '취소'); cancel.type = 'button';
          var m = el('p', 'err');
          cancel.onclick = function () { f.remove(); };
          save.onclick = async function () {
            var ps = presetOf(sel.value), perms = readBoxes(pb);
            if (!perms.length) { m.textContent = '하나 이상 체크해 주세요.'; return; }
            save.disabled = true; var rr = await sb.rpc('admin_set_access', { target: a.id, new_role: ps.role, new_courses: ps.courses, new_perms: perms }); save.disabled = false;
            if (rr.error) { m.textContent = '저장하지 못했어요: ' + rr.error.message; return; }
            toast(a.display_name + ' 권한을 바꿨어요'); loadAccounts();
          };
          var lab = el('label', 'hint', '구분'); var acts = el('div', 'row-end'); acts.append(cancel, save);
          f.append(lab, sel, pb, m, acts); row.append(f);
        };
      }
      box.append(row);
    });
  }
  $('#accReload').onclick = loadAccounts;
  $('#manForm').addEventListener('submit', async function (e) {
    e.preventDefault(); var msg = $('#manMsg'); msg.className = 'err'; msg.textContent = '저장 중…';
    var r = await sb.from('manuals').insert({ title: $('#m1').value.trim(), content: $('#m2').value, sort_order: parseInt($('#m3').value, 10) || 0 }).select('id,title,content,sort_order,updated_at').single();
    if (r.error) { msg.textContent = '저장하지 못했어요.'; return; }
    S.manuals.push(r.data); S.manuals.sort(function (a, b) { return a.sort_order - b.sort_order; }); renderCounts();
    msg.className = 'err ok'; msg.textContent = '매뉴얼을 저장했어요.'; this.reset();
  });

  sb.auth.onAuthStateChange(function (ev) { if (ev === 'SIGNED_OUT') { S.user = null; } });
  init().catch(function () { showLogin(); });
})();
