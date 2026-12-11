// 全ページ共通の動き（2026-12-10 改修指示書 ①）：検索・日付を直す・新しい案件・その他・行き先リンク・知らせ
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CASTERS = ['佐々木 あや','中村 りん','高木 ゆい','森 さくら','小川 みお','藤井 なつ','石田 かな','岡本 れい','松本 ひな','井上 あおい'];
// Q-15 担当者も探せるように：[名前, 案件の担当の頭文字, 肩書]
const STAFF = [['山本さん','山','営業'],['実務担当','実','実務'],['営業部','営','営業'],['高橋徹','','管理者']];
const CLIENTS = ['ほしぞら広告','あおば代理店','こもれび商事','ゆうなぎ企画','しらかば通商'];
const OWNERS = [['山','山本'],['実','実務担当'],['営','営業担当']];
const TYPES = ['A 選考型','B ギフティング','C イベント','D 著名人'];
const STEPS = ['候補者リスト提出','起用者へ打診','住所の引き上げ','発送','構成案の提出・お戻し','初稿の提出・お戻し','投稿','投稿URLの回収','数値の取りまとめ','完了報告'];
const REASONS = ['先方の確認待ち','起用者の都合','発送の都合','撮り直し'];
const deals = () => (typeof D !== 'undefined' ? D : []);
const md = d => { const t = new Date(2026, 11, 9 + d); return `${t.getMonth() + 1}/${t.getDate()}`; };

/* ---------- 知らせ（トースト） ---------- */
let toastT;
function toast(msg, undo) {
  let el = $('#ui-toast'); if (!el) { el = document.createElement('div'); el.id = 'ui-toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button type="button">元に戻す</button>' : ''}`;
  el.className = 'on'; clearTimeout(toastT); toastT = setTimeout(() => el.className = '', 6000);
  if (undo) el.querySelector('button').onclick = () => { undo(); el.className = ''; };
}

/* ---------- 小窓（モーダル）共通 ---------- */
let back = null;
function modal(title, sub, html, onReady) {
  close(); back = document.activeElement;
  const ov = document.createElement('div'); ov.className = 'ui-ov'; ov.id = 'ui-ov';
  ov.innerHTML = `<div class="ui-md" role="dialog" aria-modal="true" aria-labelledby="ui-mt"><div class="ui-mh"><div><h3 id="ui-mt">${title}</h3>${sub ? `<p>${sub}</p>` : ''}</div><button type="button" class="ui-x" aria-label="閉じる"><svg class="ic"><use href="#i-x"/></svg></button></div>${html}</div>`;
  document.body.appendChild(ov); document.body.classList.add('ui-lock');
  ov.addEventListener('click', e => { if (e.target === ov) close(); });
  $('.ui-x', ov).onclick = close; $$('[data-close]', ov).forEach(b => b.onclick = close);
  onReady(ov); const f = $('select, input, textarea', ov); if (f) f.focus();
}
function close() { const ov = $('#ui-ov'); if (!ov) return; ov.remove(); document.body.classList.remove('ui-lock'); if (back) back.focus(); }

/* ---------- P0-2 日付を直す：案件 → 工程 → 新しい日付 → 理由（必須）→ 保存 ---------- */
function openDateFix() {
  const ds = deals();
  modal('日付を直す', '直すと、案件の担当と依頼した人に知らせが届きます', `
    <label class="ui-l" for="df-d">案件</label>
    <select id="df-d"><option value="">案件を選ぶ</option>${ds.map((x, i) => `<option value="${i}">${esc(x[0])}（${esc(x[1])}）</option>`).join('')}</select>
    <label class="ui-l" for="df-s">工程</label>
    <select id="df-s" disabled><option>先に案件を選んでください</option></select>
    <label class="ui-l" for="df-n">新しい日付</label>
    <div class="ui-two"><span class="ui-now" id="df-now">いまの期日 —</span><svg class="ic"><use href="#i-arrow"/></svg><input id="df-n" type="date" min="2026-12-01"></div>
    <label class="ui-l" for="df-r">理由<em>必須</em></label>
    <div class="ui-chips" role="group" aria-label="よくある理由">${REASONS.map(r => `<button type="button" aria-pressed="false">${r}</button>`).join('')}</div>
    <textarea id="df-r" rows="2" placeholder="ひとこと（例：先方の確認が12/12になるため）"></textarea>
    <div class="ui-ft"><span class="ui-need" id="df-need">案件・工程・新しい日付・理由を入れると保存できます</span><button type="button" class="ui-q" data-close>閉じる</button><button type="button" class="ui-p" id="df-ok" disabled>保存する</button></div>`, ov => {
    const d = $('#df-d', ov), s = $('#df-s', ov), n = $('#df-n', ov), r = $('#df-r', ov), ok = $('#df-ok', ov);
    const check = () => { const go = d.value !== '' && !s.disabled && n.value && r.value.trim(); ok.disabled = !go; $('#df-need', ov).style.visibility = go ? 'hidden' : 'visible'; };
    d.onchange = () => { const x = ds[d.value]; s.disabled = !x;
      s.innerHTML = x ? [x[4], ...STEPS.filter(t => t !== x[4])].map((t, i) => `<option${i ? '' : ' selected'}>${esc(t)}</option>`).join('') : '<option>先に案件を選んでください</option>';
      s.onchange(); check(); };
    s.onchange = () => { const x = ds[d.value]; $('#df-now', ov).textContent = x && s.selectedIndex === 0 ? `いまの期日 ${md(x[5])}` : 'いまの期日 —'; };
    $$('.ui-chips button', ov).forEach(b => b.onclick = () => { $$('.ui-chips button', ov).forEach(o => o.setAttribute('aria-pressed', o === b)); r.value = b.textContent; check(); });
    n.oninput = r.oninput = check;
    ok.onclick = () => { const x = ds[d.value], step = s.value, [, m, dd] = n.value.split('-').map(Number); close();
      toast(`「${x[0]}」の${step}を${m}/${dd}に変更しました`, () => toast('変更を取り消しました')); };
  });
}

/* ---------- P0-3 新しい案件 ---------- */
function openNewDeal() {
  modal('新しい案件', '保存すると案件の画面へ進みます。あとから直せます', `
    <label class="ui-l" for="nd-n">案件名<em>必須</em></label><input id="nd-n" placeholder="例：ブランドA 冬の保湿ケア">
    <div class="ui-g2">
      <div><label class="ui-l" for="nd-c">クライアント<em>必須</em></label><select id="nd-c"><option value="">選ぶ</option>${CLIENTS.map(c => `<option>${c}</option>`).join('')}</select></div>
      <div><label class="ui-l" for="nd-o">担当<em>必須</em></label><select id="nd-o"><option value="">選ぶ</option>${OWNERS.map(o => `<option value="${o[0]}">${o[1]}</option>`).join('')}</select></div>
    </div>
    <span class="ui-l" id="nd-tl">種類<em>必須</em></span>
    <div class="ui-seg" role="radiogroup" aria-labelledby="nd-tl">${TYPES.map(t => `<button type="button" role="radio" aria-checked="false" data-t="${t}"><b>${t[0]}</b>${t.slice(2)}</button>`).join('')}</div>
    <div class="ui-g2">
      <div><label class="ui-l" for="nd-a">受注額</label><div class="ui-unit"><input id="nd-a" inputmode="numeric" placeholder="1,200,000"><span>円</span></div></div>
      <div><label class="ui-l" for="nd-m">粗利率</label><div class="ui-unit"><input id="nd-m" inputmode="numeric" value="60"><span>%</span></div></div>
    </div>
    <div class="ui-g2">
      <div><label class="ui-l" for="nd-s">投稿期間</label><div class="ui-two"><input id="nd-s" type="date" aria-label="投稿の始まり"><span>〜</span><input id="nd-e" type="date" aria-label="投稿の終わり"></div></div>
      <div><label class="ui-l" for="nd-k">起用者数</label><div class="ui-unit"><input id="nd-k" inputmode="numeric" placeholder="10"><span>人</span></div></div>
    </div>
    <div class="ui-ft"><span class="ui-need" id="nd-need">案件名・クライアント・担当・種類を入れると保存できます</span><button type="button" class="ui-q" data-close>閉じる</button><button type="button" class="ui-p" id="nd-ok" disabled>保存して案件を開く</button></div>`, ov => {
    let typ = '';
    const ok = $('#nd-ok', ov), check = () => { const go = $('#nd-n', ov).value.trim() && $('#nd-c', ov).value && $('#nd-o', ov).value && typ; ok.disabled = !go; $('#nd-need', ov).style.visibility = go ? 'hidden' : 'visible'; };
    $$('.ui-seg button', ov).forEach(b => b.onclick = () => { typ = b.dataset.t; $$('.ui-seg button', ov).forEach(o => o.setAttribute('aria-checked', o === b)); check(); });
    $$('input, select', ov).forEach(e => e.addEventListener('input', check));
    $('#nd-a', ov).addEventListener('blur', e => { const v = e.target.value.replace(/[^\d]/g, ''); e.target.value = v ? Number(v).toLocaleString() : ''; });
    ok.onclick = () => { location.href = 'deal.html?new=1'; };
  });
}

/* ---------- P0-1 検索（⌘K / Ctrl+K）：案件・起用者・クライアント ---------- */
function setupSearch() {
  const box = $('.top .search'); if (!box) return;
  box.innerHTML = `<svg class="ic"><use href="#i-search"/></svg><input type="search" id="ui-q" role="combobox" aria-autocomplete="list" autocomplete="off" aria-label="案件・起用者・クライアント・担当者を探す" aria-controls="ui-sr" aria-expanded="false" placeholder="${matchMedia('(max-width:760px)').matches ? '探す' : '案件・起用者・クライアント・担当者を探す'}"><kbd>${/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl K'}</kbd><div class="ui-sr" id="ui-sr" role="listbox" hidden></div>`;
  const q = $('#ui-q'), sr = $('#ui-sr'); let cur = -1;
  const hit = (s, w) => s.toLowerCase().includes(w);
  const draw = () => { const w = q.value.trim().toLowerCase(); cur = -1;
    if (!w) { sr.hidden = true; q.setAttribute('aria-expanded', 'false'); return; }
    let html;
    if (w.length < 2) html = '<p class="ui-sm">2文字以上で探せます</p>';
    else {
      const g = [['案件', deals().filter(x => hit(x[0], w) || hit(x[1], w)).slice(0, 5).map(x => [x[0], `${x[1]}・${x[4]}`, 'deal.html', 'i-deal'])],
                 ['起用者', CASTERS.filter(c => hit(c, w)).slice(0, 5).map(c => [c, '起用者', 'deal.html', 'i-team'])],
                 ['クライアント', CLIENTS.filter(c => hit(c, w)).slice(0, 5).map(c => [c, `案件 ${deals().filter(x => x[1] === c).length}件`, 'clients.html', 'i-client'])],
                 ['担当者', STAFF.filter(m => hit(m[0], w) || hit(m[2], w)).map(([n, k, r]) => [n, k ? `${r}・担当の案件 ${deals().filter(x => x[6].includes(k)).length}件` : r, k ? `deals.html?owner=${encodeURIComponent(k)}` : 'members.html', 'i-team'])]].filter(x => x[1].length);
      html = g.length ? g.map(([h, it]) => `<div class="ui-sg">${h}</div>${it.map(([t, s, u, ic]) => `<a role="option" href="${u}"><svg class="ic"><use href="#${ic}"/></svg><span><b>${esc(t)}</b><small>${esc(s)}</small></span></a>`).join('')}`).join('')
        : '<p class="ui-sm">見つかりません。条件を変えてください</p>';
    }
    sr.innerHTML = html; sr.hidden = false; q.setAttribute('aria-expanded', 'true'); };
  q.addEventListener('input', draw); q.addEventListener('focus', draw);
  q.addEventListener('keydown', e => { const it = $$('a', sr);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!it.length) return; cur = (cur + (e.key === 'ArrowDown' ? 1 : -1) + it.length) % it.length; it.forEach((a, i) => a.classList.toggle('on', i === cur)); }
    else if (e.key === 'Enter' && it.length) { e.preventDefault(); location.href = (it[cur] || it[0]).getAttribute('href'); }
    else if (e.key === 'Escape') { q.value = ''; draw(); q.blur(); } });
  document.addEventListener('click', e => { if (!box.contains(e.target)) { sr.hidden = true; q.setAttribute('aria-expanded', 'false'); } });
  document.addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); q.focus(); q.select(); } });
}

/* ---------- P0-4 スマホ「その他」：全メニューを下から出す ---------- */
function setupMore() {
  const more = $$('.tabbar a').pop(); if (!more || !$('#nav')) return;
  more.setAttribute('role', 'button'); more.setAttribute('aria-expanded', 'false'); more.setAttribute('aria-controls', 'ui-more'); more.setAttribute('aria-label', 'その他のメニュー');
  const sh = document.createElement('div'); sh.className = 'ui-sh'; sh.id = 'ui-more'; sh.hidden = true;
  let html = '', open = false;
  $$('#nav > *').forEach(el => {
    if (el.classList.contains('nav-h')) { html += `${open ? '</div>' : ''}<div class="ui-shh">${el.textContent}</div><div class="ui-shg">`; open = true; return; }
    if (!open) { html += '<div class="ui-shg">'; open = true; }
    const ic = $('use', el); html += `<a href="${el.getAttribute('href')}"${el.classList.contains('on') ? ' aria-current="page"' : ''}><svg class="ic"><use href="${ic ? ic.getAttribute('href') : '#i-dash'}"/></svg>${esc(el.textContent.replace(/\d+$/, '').trim())}</a>`;
  });
  sh.innerHTML = `<div class="ui-shp" role="dialog" aria-modal="true" aria-label="すべてのメニュー"><div class="ui-grab"></div><div class="ui-mh"><h3>メニュー</h3><button type="button" class="ui-x" aria-label="閉じる"><svg class="ic"><use href="#i-x"/></svg></button></div>${html}${open ? '</div>' : ''}</div>`;
  document.body.appendChild(sh);
  const set = v => { sh.hidden = !v; more.setAttribute('aria-expanded', v); document.body.classList.toggle('ui-lock', v); if (v) $('.ui-x', sh).focus(); else more.focus(); };
  more.addEventListener('click', e => { e.preventDefault(); set(sh.hidden); });
  sh.addEventListener('click', e => { if (e.target === sh) set(false); });
  $('.ui-x', sh).onclick = () => set(false);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !sh.hidden) set(false); });
}

/* ---------- P0-5 / P1-7 行き先・名前 ---------- */
function setupLinks() {
  $$('.top .acts .btn').forEach(b => { const t = b.textContent.trim();
    if (t === '打刻') b.onclick = () => location.href = 'punch.html';
    if (t === '日付を直す') { b.onclick = openDateFix; b.setAttribute('aria-label', '日付を直す'); } });
  const bell = $('.top .bell'); if (bell) bell.onclick = () => location.href = 'notice.html';
  $$('.btn').forEach(b => { if (b.textContent.trim() === '新しい案件') b.onclick = openNewDeal; });
  const col = $('.ws .collapse'); if (col) col.setAttribute('aria-label', '左のメニューを畳む');
  $$('[role="tablist"] > button').forEach(b => { if (!b.getAttribute('role')) b.setAttribute('role', 'tab'); });
}

/* ---------- P0-6 上の帯：今月の受注金額（data.js の MONEY だけを見る） ---------- */
const man = y => { const v = Math.abs(y) / 10000, s = y === 0 ? '0' : v < 1 ? String(+v.toFixed(1)) : Math.round(v).toLocaleString('ja-JP'); return (y < 0 ? '−' : '') + s + '万円'; };
function setupMoney() {
  const g = $('.top .goal'); if (!g || typeof MONEY === 'undefined') return;
  g.href = 'dash.html'; g.title = '今月の受注金額（計上月ベース）と目標';
  g.removeAttribute('aria-label');   // P1-7：名前は表示の文字そのまま（label-content-name-mismatch を出さない）
  g.innerHTML = `<span class="gl">今月の受注金額</span><span class="gv num">${MONEY.rate}<small>%</small></span><span class="gb"><b style="width:${Math.min(100, MONEY.rate)}%"></b></span><span class="gs num">${man(MONEY.sales)} / ${man(MONEY.goal)}</span>`;
}
/* P1-6 共通の状態表示：空（EmptyState）・エラー（ErrorState）・読み込み中（Skeleton）
   見本では URL に ?state=empty / error / loading を付けると、各一覧でその状態を確かめられる */
const stEmpty = (msg, btn) => `<div class="ui-st" role="status"><img src="tas/tas.png" alt=""><p>${msg}</p>${btn || ''}</div>`;
const stError = (msg = '読み込めませんでした', again = 'もう一度読み込む') => `<div class="ui-st err" role="alert"><img src="tas/tas-late.png" alt=""><p>${msg}</p><button type="button" class="btn btn-line" data-st-retry>${again}</button></div>`;
const stSkel = (kind = 'rows', n = 5) => `<div class="ui-skw"><p class="ui-skl"><img src="tas/tas.png" alt="">読み込み中…</p><div class="ui-sk ${kind}" aria-busy="true" aria-label="読み込み中">${Array.from({ length: n }, () => '<i></i>').join('')}</div></div>`;
const ST_PAGES = {
  'deals.html': ['#view', () => stEmpty('条件に合う案件はありません。条件を変えるか、新しい案件を作ってください', '<button type="button" class="btn btn-dark" onclick="GVA.openNewDeal()">新しい案件</button>'), 'rows'],
  'clients.html': ['#list', () => stEmpty('まだクライアントがありません', '<button type="button" class="btn btn-dark" onclick="document.getElementById(\'add\').click()">クライアント追加</button>'), 'rows'],
  'notice.html': ['#nlist', () => stEmpty('新しい知らせはありません'), 'rows'],
  'billing.html': ['.tw', () => stEmpty('請求がまだ登録されていません'), 'cards'],
};
const ST_K = new URLSearchParams(location.search).get('state');   // ページ側が URL を書き換える前に読んでおく
function setupStates() {
  const k = ST_K, cf = ST_PAGES[location.pathname.split('/').pop() || 'home.html'];
  if (!k || !cf) return; const el = $(cf[0]); if (!el) return;
  el.innerHTML = k === 'empty' ? cf[1]() : k === 'error' ? stError() : k === 'loading' ? stSkel(cf[2], cf[2] === 'cards' ? 3 : 5) : el.innerHTML;
  const r = $('[data-st-retry]', el); if (r) r.onclick = () => { const u = new URL(location.href); u.searchParams.delete('state'); location.href = u.href; };
}
/* P1-7 横に流れる表など：キーボードでも動かせるように、フォーカスできるようにして名前を付ける */
function setupScrollers() {
  const run = () => document.querySelectorAll('body *').forEach(el => {
    if (el.hasAttribute('tabindex') || el.closest('.ui-dlg')) return;
    const ox = getComputedStyle(el).overflowX; if (ox !== 'auto' && ox !== 'scroll') return;
    if (el.scrollWidth <= el.clientWidth + 1 || el.querySelector('a[href],button,input,select,textarea,[tabindex]')) return;
    const h = el.closest('section, .card, .nc, .rc')?.querySelector('h2, h3');
    el.tabIndex = 0; el.setAttribute('role', 'region'); el.setAttribute('aria-label', `${h ? h.textContent.trim() + '：' : ''}横に動かして見る`);
  });
  run(); let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(run, 200); });
}
/* タスは1画面に1体：空・エラー・読み込み中が出ているあいだは、ほかのタスを隠す（DESIGN.md「キャラクター」） */
function setupOneTas() {
  let q = 0;
  const run = () => { q = 0; const st = document.querySelector('.ui-st img, .ui-skl img');
    document.querySelectorAll('img[src*="tas/"]').forEach(i => { i.classList.toggle('tas-off', !!st && i !== st); }); };
  new MutationObserver(() => { if (!q) q = requestAnimationFrame(run); }).observe(document.body, { childList: true, subtree: true });
  run();
}
/* P2-1 見本の基準日：右上に1つだけ出す（本番は端末の現在日なので出さない） */
function setupSampleDate() {
  const a = $('.top .acts'); if (!a || typeof MONEY === 'undefined' || $('.ui-sd')) return;
  const [, m, d] = MONEY.today.split('-').map(Number);
  a.insertAdjacentHTML('afterbegin', `<span class="ui-sd" title="見本の画面は、日付をこの日に固定しています（打刻だけは実際の日時）">見本<span class="ui-sdl">の日付：</span><b class="num">${m}/${d}</b></span>`);
}
/* ⓘ：マウスを乗せる・押す・フォーカスで定義を出す */
function setupTips() {
  const tip = document.createElement('div'); tip.id = 'ui-tip'; tip.setAttribute('role', 'tooltip'); tip.hidden = true; document.body.appendChild(tip);
  let cur = null;
  const show = b => { cur = b; tip.textContent = b.dataset.tip; tip.hidden = false; b.setAttribute('aria-expanded', 'true'); b.setAttribute('aria-describedby', 'ui-tip');
    const r = b.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
    tip.style.top = (r.bottom + 8 + h > innerHeight ? r.top - h - 8 : r.bottom + 8) + 'px'; };
  const hide = () => { if (!cur) return; cur.setAttribute('aria-expanded', 'false'); cur.removeAttribute('aria-describedby'); cur = null; tip.hidden = true; };
  let pin = null;   // 押して開いたものは、もう一度押すか外を押すまで出したまま
  document.addEventListener('click', e => { const b = e.target.closest('.itip'); if (b) { e.preventDefault(); e.stopPropagation(); if (pin === b) { pin = null; hide(); } else { pin = b; show(b); } } else { pin = null; hide(); } }, true);
  document.addEventListener('mouseover', e => { const b = e.target.closest('.itip'); if (b && !pin) show(b); });
  document.addEventListener('mouseout', e => { if (e.target.closest('.itip') && !pin) hide(); });
  document.addEventListener('focusin', e => { const b = e.target.closest('.itip'); b ? show(b) : hide(); });
  addEventListener('scroll', () => { pin = null; hide(); }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { pin = null; hide(); } });
}

document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
/* ---------- Q-10 左メニューを畳む（アイコンだけにする。次に開いたときも覚えておく） ---------- */
function setupCollapse() {
  const b = $('.side .collapse'); if (!b) return;
  $$('#nav a').forEach(a => { const t = a.textContent.trim(); if (t) { a.title = t; a.setAttribute('aria-label', t); } });
  const set = on => { document.body.classList.toggle('nav-mini', on); b.setAttribute('aria-expanded', String(!on)); b.setAttribute('aria-label', on ? '左メニューを広げる' : '左メニューを畳む'); };
  let on = false; try { on = localStorage.getItem('gva-nav-mini') === '1'; } catch (e) {}
  set(on);
  b.onclick = () => { on = !on; set(on); try { localStorage.setItem('gva-nav-mini', on ? '1' : '0'); } catch (e) {} };
}

/* ---------- Q-11 画面の中で開くフォームも、共通のモーダルと同じ閉じ方にする ----------
   Esc・背景を押す・右上の × の3通りで閉じる。閉じるときは各画面の「閉じる」ボタンを押したのと同じにする。
   閉じたら、開く前に触っていたボタンへフォーカスを戻す。 */
const DLG = '.fm, form.ac[data-form="req-leave"], form.ac[data-form="req-correction"], .ov.show > .md';
function setupDialogs() {
  let opener = null, cur = null, openerText = '';
  document.addEventListener('focusin', e => { if (!e.target.closest(DLG) && !e.target.closest('#ui-ov')) { opener = e.target; openerText = opener.textContent.trim(); } }, true);
  document.addEventListener('pointerdown', e => { const b = e.target.closest('button, a, [tabindex]'); if (b && !b.closest(DLG) && !b.closest('#ui-ov')) { opener = b; openerText = b.textContent.trim(); } }, true);
  const visible = el => getComputedStyle(el).display !== 'none' && el.isConnected;
  const closer = d => $$('button', d).find(b => !b.classList.contains('ui-x') && b.textContent.trim() === '閉じる');
  const shut = () => { if (!cur) return; const b = closer(cur); if (b) b.click(); else if (cur.matches('.md')) cur.parentNode.classList.remove('show'); };
  const scan = () => {
    const d = $$(DLG).find(visible) || null;
    if (d && !d.classList.contains('ui-dlg')) {
      d.classList.add('ui-dlg'); d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
      const h = $('h2, h3', d); if (h) { h.id = h.id || 'ui-dh-' + Math.random().toString(36).slice(2, 7); d.setAttribute('aria-labelledby', h.id); }
      if (!$(':scope > .ui-x', d)) { const x = document.createElement('button'); x.type = 'button'; x.className = 'ui-x ui-dx'; x.setAttribute('aria-label', '閉じる'); x.innerHTML = '<svg class="ic" style="width:16px;height:16px"><use href="#i-x"/></svg>'; x.onclick = shut; d.prepend(x); }
      if (!cur) { const f = $('input:not([type=hidden]), select, textarea', d); if (f && !d.contains(document.activeElement)) f.focus(); }
    }
    if (!d && cur) { if (document.body.classList.contains('ui-dlg-open')) document.body.classList.remove('ui-dlg-open'); const o = opener && opener.isConnected ? opener : $$('button, a').find(x => openerText && x.textContent.trim() === openerText); if (o) o.focus(); }
    if (d && !document.body.classList.contains('ui-dlg-open')) document.body.classList.add('ui-dlg-open');
    cur = d;
  };
  new MutationObserver(() => requestAnimationFrame(scan)).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'hidden', 'style'] });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && cur && !$('#ui-ov')) { e.preventDefault(); shut(); } });
  document.addEventListener('click', e => { if (!cur || $('#ui-ov') || !cur.isConnected) return; if (cur.contains(e.target) || e.target.closest('.toast, .ui-toast, #ui-tip')) return;
    if (cur.matches('.md') ? e.target === cur.parentNode : true) { e.preventDefault(); e.stopPropagation(); shut(); } }, true);
  scan();
}

const init = () => { setupSearch(); setupMore(); setupLinks(); setupMoney(); setupTips(); setupCollapse(); setupDialogs(); setupSampleDate(); setTimeout(setupStates, 0); setTimeout(setupScrollers, 50); setupOneTas(); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
/* ---------- P1-15 CSVを出す：今の絞り込みの結果を UTF-8（BOM付き）で。ファイル名は gva_<名前>_YYYYMMDD.csv ---------- */
function csv(name, head, rows) {
  const q = v => { const t = String(v ?? ''); return /[",\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
  const body = [head, ...rows].map(r => r.map(q).join(',')).join('\r\n');
  const day = (typeof MONEY !== 'undefined' ? MONEY.today : new Date().toISOString().slice(0, 10)).replace(/-/g, '');
  const file = `gva_${name}_${day}.csv`;
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + body], { type: 'text/csv;charset=utf-8' })); a.download = file;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  toast(`${file} を出しました（${rows.length}行）`);
}
window.GVA = { toast, modal, close, openDateFix, openNewDeal, man, csv, empty: stEmpty, error: stError, skel: stSkel};
})();
