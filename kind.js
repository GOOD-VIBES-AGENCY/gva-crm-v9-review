// 種類と状態の共通定義。どのページでも同じ色・同じアイコンを使う（DESIGN.md「色の意味」）
const KIND = {
  post:  { l: '投稿予定', c: '#F28C5A', i: '<rect x="4.5" y="1.5" width="7" height="13" rx="1.6"/><path d="M7 12.3h2"/>' },
  ship:  { l: '発送', c: '#35A9BE', i: '<path d="M2 5l6-3 6 3v6l-6 3-6-3z"/><path d="M2 5l6 3 6-3M8 8v6"/>' },
  shoot: { l: '撮影・イベント当日', c: '#D96F9E', i: '<rect x="1.5" y="4.5" width="13" height="9" rx="1.6"/><circle cx="8" cy="9" r="2.4"/><path d="M5.5 4.5l1-2h3l1 2"/>' },
  due:   { l: '工程の期日', c: '#9A86EE', i: '<path d="M3.5 14.5v-12M3.5 2.5h8l-1.6 3 1.6 3h-8"/>' },
  money: { l: '請求・入金', c: '#C29445', i: '<path d="M4 2.5l4 5 4-5M8 7.5v6M5 8.5h6M5 11h6"/>' },
  right: { l: '二次利用の期限', c: '#8592A6', i: '<rect x="3" y="7" width="10" height="7.5" rx="1.4"/><path d="M5.5 7V5a2.5 2.5 0 015 0v2"/>' },
};
const STI = {
  late: '<circle cx="8" cy="8" r="6.3"/><path d="M8 4.8v3.8M8 11v.4"/>',
  soon: '<circle cx="8" cy="8" r="6.3"/><path d="M8 4.5V8l2.3 1.5"/>',
  done: '<path d="M3 8.5l3.2 3L13 4.5"/>',
};
const kSvg = p => `<svg class="ei" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const kIco = (k, big) => `<span class="k-ico${big ? ' big' : ''}" style="--c:${KIND[k].c}">${kSvg(KIND[k].i)}</span>`;
// 状態ピル：days<0 遅れ / 0〜3 もうすぐ / それ以上 先 / done 済み
const stPill = (days, done) => done ? `<span class="st st-done">${kSvg(STI.done)}済み</span>`
  : days < 0 ? `<span class="st st-late">${kSvg(STI.late)}期限を${-days}日過ぎた</span>`
  : days === 0 ? `<span class="st st-soon">${kSvg(STI.soon)}今日</span>`
  : days === 1 ? `<span class="st st-soon">${kSvg(STI.soon)}明日</span>`
  : days <= 3 ? `<span class="st st-soon">${kSvg(STI.soon)}あと${days}日</span>`
  : `<span class="st st-later">あと${days}日</span>`;
