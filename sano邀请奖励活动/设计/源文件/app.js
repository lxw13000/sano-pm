const root = document.querySelector('#app');
const panel = document.querySelector('#panel');
const toast = document.querySelector('#toast');
const DAY = 86400000;
const labels = { official: '官方充值', third: '三方充值', paid: '已发放', locked: '锁定中' };
const inviters = [
  { id: '310027', name: 'Mira', identities: ['优质主播'] },
  { id: '310058', name: 'Nora', identities: ['超级主播', '优质主播'] },
  { id: '310064', name: '主播C', identities: [] },
  { id: '310081', name: 'Iris', identities: ['超级主播'] },
];
const invitees = [
  { id: '820146', name: 'Luna', tone: 'rose', owner: '310027', bound: '2026-11-01T10:00:00' },
  { id: '820273', name: 'Kai', tone: 'mint', owner: '310027', bound: '2026-11-03T10:00:00' },
  { id: '820391', name: 'Ava', tone: 'lavender', owner: '310027', bound: '2026-11-06T10:00:00' },
  { id: '820099', name: 'Jin', tone: 'rose', owner: '310027', bound: '2026-09-20T10:00:00' },
  { id: '820501', name: 'Theo', tone: 'mint', owner: '310058', bound: '2026-11-04T10:00:00' },
  { id: '820633', name: 'Ivy', tone: 'lavender', owner: '310064', bound: '2026-11-02T10:00:00' },
  { id: '820799', name: 'Zoe', tone: 'rose', owner: '310081', bound: '2026-11-03T10:00:00' },
];
const versions = [{
  number: 1, official: 2, third: 1.5, start: '2026-09-01T00:00:00', end: '2027-02-01T00:00:00',
  effective: '2026-08-30T10:00:00',
}];
function timestamp(value) { return Date.parse(value + '+08:00'); }
function fromTimestamp(value) { return new Date(value + 8 * 3600000).toISOString().slice(0, 19); }
function addDays(value, days) { return fromTimestamp(timestamp(value) + days * DAY); }
const ledger = [
  { id: 'IR-1087', user: '820146', owner: '310027', type: 'third', channel: '币商 · 消费金币', coins: 120000, time: '2026-11-11T09:40:22', identity: '优质主播' },
  { id: 'IR-1085', user: '820146', owner: '310027', type: 'official', channel: '官方充值 · 消费金币', coins: 45000, time: '2026-11-10T20:16:05', identity: '优质主播' },
  { id: 'IR-1079', user: '820273', owner: '310027', type: 'official', channel: '官方充值 · 消费金币', coins: 250000, time: '2026-11-09T15:03:11', identity: '优质主播' },
  { id: 'IR-1070', user: '820391', owner: '310027', type: 'third', channel: '第三方 · 消费金币', coins: 80000, time: '2026-11-08T17:52:10', identity: '优质主播' },
  { id: 'IR-1061', user: '820501', owner: '310058', type: 'third', channel: '第三方 · 消费金币', coins: 580000, time: '2026-11-07T11:52:10', identity: '超级主播、优质主播' },
  { id: 'IR-1055', user: '820633', owner: '310064', type: 'official', channel: '官方充值 · 消费金币', coins: 320000, time: '2026-11-06T16:20:00', identity: '超级主播' },
  { id: 'IR-1026', user: '820099', owner: '310027', type: 'official', channel: '官方充值 · 消费金币', coins: 60000, time: '2026-09-25T16:05:21', identity: '优质主播' },
].map(row => {
  const rate = versions[0][row.type];
  return { ...row, rate, version: 1, transaction: 'TX-' + row.id.slice(3),
    bound: invitees.find(user => user.id === row.user).bound,
    diamonds: Math.floor(row.coins * Math.round(rate * 100) / 10000),
    due: row.type === 'official' ? addDays(row.time, 60) : null,
    paidAt: row.type === 'third' ? row.time : null };
});
const money = value => '$' + (value / 10000).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 });
const integer = value => value.toLocaleString('en-US');
const seconds = value => value.length === 16 ? value + ':00' : value;
const displayTime = value => seconds(value).replace('T', ' ');
const current = () => versions.at(-1);
const route = () => location.hash.slice(1) || 'h5';
let clock = '2026-11-19T14:30:00';
let h5Id = '';
let h5Range = 'recent';
let adminId = '';
let adminRange = 'recent';
let detail = null;
let detailTab = 'people';
let detailId = '';
let detailType = '';
let detailStatus = '';
let detailOrder = '';
let returnFocus = null;
let toastTimer;
let risk = false;
let nextOrder = 2000;
let demoResult = '按每笔充值检查身份和近30天邀请范围；推进时间后按原官方订单到期划拨。';
function now() {
  return ({ before: '2026-08-31T12:00:00', ended: '2027-02-02T12:00:00', matured: '2027-01-20T12:00:00' })[route()] || clock;
}
function identities(owner) {
  return route() === 'canceled' && owner.id === '310027' ? [] : owner.identities;
}
function phase() {
  return now() < current().start ? ['未开始', 'neutral'] : now() >= current().end ? ['已结束', 'neutral'] : ['进行中', 'live'];
}
function within30(bound, at) {
  const elapsed = timestamp(at) - timestamp(bound);
  return elapsed >= 0 && elapsed < 30 * DAY;
}
function people(owner, range) {
  return invitees.filter(user => user.owner === owner && user.bound <= now() && (range === 'all' || within30(user.bound, now())));
}
function rewardRows() {
  return ledger.filter(row => row.time <= now()).map(row => {
    const paid = row.type === 'third' || now() >= row.due;
    return { ...row, status: paid ? 'paid' : 'locked', paidAt: paid ? row.paidAt || row.due : null };
  });
}
function sum(rows) {
  const result = { total: 0, paid: 0, locked: 0, official: 0, third: 0, officialCoins: 0, thirdCoins: 0 };
  for (const row of rows) {
    result.total += row.diamonds;
    result[row.status] += row.diamonds;
    result[row.type] += row.diamonds;
    result[row.type + 'Coins'] += row.coins;
  }
  return result;
}
function phasePill() {
  const [label, style] = phase();
  return `<span class="pill ${style}"><i></i>${label}</span>`;
}
function avatar(user) { return `<span class="avatar ${user.tone || 'lavender'}" aria-hidden="true">${user.name[0]}</span>`; }
function windowDates() {
  return `<div class="dates"><span>${displayTime(current().start)}</span><span class="date-dash">—</span><span>${displayTime(current().end)}</span></div>`;
}
function sceneLink() { return '<a class="scene-link" href="../原型导航.html">原型导航 ↗</a>'; }
function identityText(owner) { return identities(owner).join('、') || '暂无参与身份'; }
function rangeOptions(selected) {
  return `<option value="recent" ${selected === 'recent' ? 'selected' : ''}>近30天邀请</option><option value="all" ${selected === 'all' ? 'selected' : ''}>全部历史邀请</option>`;
}
function empty(title, note = '') {
  return `<div class="empty"><span class="empty-mark" aria-hidden="true">–</span><strong>${title}</strong>${note ? `<p>${note}</p>` : ''}</div>`;
}
function renderProfile() {
  root.innerHTML = `<div class="phone">
    <header class="mobile-bar"><h1>个人中心</h1>${sceneLink()}</header>
    <section class="profile"><div class="person">${avatar(inviters[0])}<div><h2>Mira</h2><small>ID 310027 · ${identityText(inviters[0])}</small></div></div></section>
    <nav class="profile-menu"><a href="#h5"><span class="menu-icon" aria-hidden="true">$</span><strong>邀请收益</strong><span aria-hidden="true">›</span></a></nav>
  </div>`;
}
function rules() {
  openPanel('充值返现规则', 'Sano Time · UTC+8', `
    <div class="rule-period">${phasePill()}${windowDates()}</div>
    <section class="rule"><h3>谁可以获得奖励</h3><p>每笔充值成功时，邀请主播具备超级主播或优质主播任意一种特殊身份即可参与。已有收益持续归属原受益主播，身份取消后仍正常到账。</p></section>
    <section class="rule"><h3>参与充值范围</h3><p>按充值成功时刻筛选近30天邀请的用户。邀请关系长期保留。官方充值、三方充值（含币商）到账为消费金币时计提，交易金币提成为0。钻石兑换不产生返现。</p></section>
    <section class="rule"><h3>两类奖励如何到账</h3><p>官方充值逐笔关联原订单，从充值成功时刻起锁定60天，到期后划拨给原受益主播。消费者风险身份变化不提前解除锁定。三方充值提成直接到账。</p></section>
    <section class="rule"><h3>奖励计算</h3><p>1美元 = 10,000金币 = 10,000钻石。10,000消费金币按2%计提200钻石（$0.02），每笔锁定充值成功时生效的比例。</p>
      <div class="rule-rates"><span>官方充值 <b>${current().official}%</b></span><span>三方充值 <b>${current().third}%</b></span></div></section>
    <section class="rule"><h3>金额与邀请筛选</h3><p>累计收益含锁定收益。单人总收益为官方和三方贡献之和，锁定金额包含在官方贡献中。邀请筛选只影响名单和邀请人数，历史奖励始终计入累计及锁定汇总。</p></section>`, 'sheet');
}
function renderH5() {
  const owner = route() === 'empty' ? { id: '310098', name: '演示用户', identities: [] } : inviters[0];
  const users = people(owner.id, h5Range);
  const rows = rewardRows().filter(row => row.owner === owner.id);
  const totals = sum(rows);
  root.innerHTML = `<div class="phone">
    <header class="mobile-bar"><a class="back" href="#profile" aria-label="返回个人中心">‹</a><h1>邀请收益</h1>
      <button type="button" class="help" id="rules" aria-label="活动规则">?</button></header>
    <main class="mobile-main">
      <section class="wallet">
        <div class="wallet-top"><span>累计收益 · 全部历史</span>${phasePill()}</div>
        <strong class="balance" data-field="h5-total">${money(totals.total)}</strong>
        <div class="wallet-bottom">
          <div><span>${h5Range === 'recent' ? '近30天邀请人数' : '历史邀请人数'}</span><b data-field="h5-count">${users.length}<small> 人</small></b></div>
          <div><span>锁定收益</span><b data-field="h5-locked">${money(totals.locked)}</b></div>
        </div>
      </section>
      <div class="identity-note"><strong>${identityText(owner)}</strong><span>${identities(owner).length ? '按每笔充值成功时的身份计提' : '新充值暂不计提，已有收益继续到账'}</span></div>
      <section class="period"><div class="period-top"><strong>活动开放时间</strong><span>Sano Time · UTC+8</span></div>${windowDates()}</section>
      <section class="invite-list">
        <div class="section-title"><h2>被邀请人</h2><label class="range-control"><span class="sr-only">邀请时间范围</span>
          <select id="h5-range">${rangeOptions(h5Range)}</select></label></div>
        <form id="h5-filter" class="search-box" role="search">
          <label class="sr-only" for="h5-id">被邀请人 ID</label><input id="h5-id" name="user" inputmode="numeric" placeholder="输入被邀请人 ID" autocomplete="off">
          <button type="submit" class="primary">查询</button><button type="button" class="subtle" id="h5-reset">清除</button>
        </form><div id="h5-results" aria-live="polite"></div>
      </section>
    </main><footer class="mobile-foot">${sceneLink()}<span>本地演示 · ${now().slice(0, 10)}</span></footer>
  </div>`;
  const form = root.querySelector('#h5-filter');
  form.elements.user.value = h5Id;
  const show = () => {
    const matching = users.filter(user => !h5Id || user.id === h5Id);
    root.querySelector('#h5-reset').hidden = !h5Id;
    root.querySelector('#h5-results').innerHTML = matching.length ? matching.map(user => {
      const s = sum(rows.filter(row => row.user === user.id));
      return `<article class="invite-card">
        <header><div class="person">${avatar(user)}<div><h3>${user.name}</h3><small>ID ${user.id}</small></div></div>
          <div class="total-chip"><span>总收益</span><b>${money(s.total)}</b></div></header>
        <div class="contribution">
          <div><span>官方充值</span><b>${money(s.officialCoins)}</b><small>贡献收益 <strong>${money(s.official)}</strong></small>
            ${s.locked ? `<small class="recharge-locked">其中锁定 <strong>${money(s.locked)}</strong></small>` : ''}</div>
          <div><span>三方充值（含币商）</span><b>${money(s.thirdCoins)}</b><small>贡献收益 <strong>${money(s.third)}</strong></small></div>
        </div>
        <footer class="invite-meta"><small>邀请于 ${user.bound.slice(0, 10)}</small><button type="button" class="text-button" data-user-orders="${user.id}">收益明细</button></footer>
      </article>`;
    }).join('') : empty('暂无匹配的邀请用户', '可清除ID或切换邀请时间范围，历史关系持续保留。');
    root.querySelectorAll('[data-user-orders]').forEach(button => button.onclick = () => showUserOrders(button.dataset.userOrders, owner.id));
  };
  form.onsubmit = event => { event.preventDefault(); h5Id = form.elements.user.value.trim(); show(); };
  root.querySelector('#h5-reset').onclick = () => { h5Id = ''; form.reset(); show(); form.elements.user.focus(); };
  root.querySelector('#h5-range').onchange = event => { h5Id = form.elements.user.value.trim(); h5Range = event.target.value; renderH5(); };
  root.querySelector('#rules').onclick = rules;
  show();
}
function showUserOrders(userId, ownerId) {
  const rows = rewardRows().filter(row => row.user === userId && row.owner === ownerId);
  const user = invitees.find(user => user.id === userId);
  openPanel(`${user.name} 的收益明细`, `ID ${userId} · Sano Time · UTC+8`, rows.length ? rows.map(row => `
    <article class="user-order"><header><b>${labels[row.type]}</b><span class="pill ${row.status}">${labels[row.status]}</span></header>
      <p>充值订单 ${row.transaction}</p><p>成功 ${displayTime(row.time)}</p>
      <p>贡献收益 <strong>${money(row.diamonds)}</strong> · ${row.rate}%</p>
      ${row.due ? `<p>锁定到期 ${displayTime(row.due)}</p>` : ''}
      ${row.paidAt ? `<p>到账 ${displayTime(row.paidAt)}</p>` : ''}
    </article>`).join('') : empty('暂无收益记录'), 'sheet');
}
function demoControls() {
  return `<details class="demo-controls"><summary>交互演示工具 · 本地样例</summary>
    <p>模拟时刻 ${displayTime(now())} · Mira 当前身份 ${identityText(inviters[0])} · Luna 风险身份 ${risk ? '风险' : '正常'}</p>
    <div><button type="button" id="demo-identity">${identities(inviters[0]).length ? '取消 Mira 身份' : '恢复 Mira 身份'}</button>
      <button type="button" id="demo-official">模拟官方充值 $1</button><button type="button" id="demo-third">模拟币商消费金币 $1</button>
      <button type="button" id="demo-risk">切换消费者风险身份</button><button type="button" id="demo-time">时间推进60天</button>
      <button type="button" id="demo-reset">重置演示</button></div><p id="demo-result" role="status">${demoResult}</p></details>`;
}
function bindDemo() {
  root.querySelector('#demo-identity').onclick = () => {
    inviters[0].identities = identities(inviters[0]).length ? [] : ['优质主播'];
    demoResult = '身份已更新。历史提成和锁定到期时间继续保留。';
    renderAdmin(); root.querySelector('.demo-controls').open = true;
  };
  root.querySelector('#demo-risk').onclick = () => {
    risk = !risk; demoResult = '消费者风险身份已切换，官方订单仍按各自60天期限锁定。';
    renderAdmin(); root.querySelector('.demo-controls').open = true;
  };
  root.querySelector('#demo-time').onclick = () => {
    clock = addDays(now(), 60); demoResult = '已推进60天。到期官方提成按原受益者到账，邀请关系保留。';
    renderAdmin(); root.querySelector('.demo-controls').open = true;
  };
  root.querySelector('#demo-reset').onclick = () => location.reload();
  for (const type of ['official', 'third']) root.querySelector('#demo-' + type).onclick = () => simulateRecharge(type);
}
function simulateRecharge(type) {
  const user = invitees[0];
  const owner = inviters[0];
  clock = fromTimestamp(timestamp(now()) + 1000);
  const at = clock;
  const cfg = versions.filter(version => version.effective <= at).at(-1);
  let reason = '';
  if (!identities(owner).length) reason = '当前未具备参与身份';
  else if (!within30(user.bound, at)) reason = '邀请时间不在充值成功时的近30天范围';
  else if (!cfg || at < cfg.start || at >= cfg.end) reason = '交易成功时间在活动开放区间外';
  if (reason) {
    demoResult = `充值成功，本笔未计提：${reason}。已产生的收益保持原归属。`;
  } else {
    const id = String(++nextOrder);
    const rate = cfg[type];
    ledger.unshift({
      id: 'IR-' + id, transaction: 'TX-' + id, user: user.id, owner: owner.id, type,
      channel: type === 'official' ? '官方充值 · 消费金币' : '币商 · 消费金币',
      coins: 10000, time: at, bound: user.bound, identity: identityText(owner), rate, version: cfg.number,
      diamonds: Math.floor(10000 * Math.round(rate * 100) / 10000),
      due: type === 'official' ? addDays(at, 60) : null, paidAt: type === 'third' ? at : null,
    });
    demoResult = `本笔${labels[type]}成功，计提${integer(ledger[0].diamonds)}钻石，${type === 'official' ? '锁定60天' : '直接到账'}。`;
  }
  renderAdmin(); root.querySelector('.demo-controls').open = true;
}
function adminLayout(section, content) {
  const config = section === 'config';
  root.innerHTML = `<div class="admin-shell">
    <aside class="sidebar"><div class="brand">SANO<span>运营管理平台</span></div><div class="nav-group">活动运营</div>
      <nav aria-label="充值返现后台"><a class="${config ? '' : 'selected'}" href="#admin">充值返现</a>
        <a class="${config ? 'selected' : ''}" href="#config">活动配置</a></nav><footer>${sceneLink()}</footer></aside>
    <div class="admin-workspace"><header class="admin-top"><span>活动运营 / 充值返现 / ${config ? '活动配置' : '收益总览'}</span><span class="clock">Sano Time · UTC+8</span></header>
      <main class="admin-main">${content}</main></div></div>`;
}
function adminHeading(title, caption, action) {
  return `<div class="admin-heading"><div><h1>${title}</h1><p>${caption}</p></div>${action}</div>`;
}
function renderAdmin() {
  const rows = rewardRows();
  const totals = sum(rows);
  const metrics = [
    ['收益总人数', new Set(rows.filter(row => row.diamonds > 0).map(row => row.owner)).size, '按受益者去重，含仅有锁定收益的人', 'beneficiaries'],
    ['收益总金额', money(totals.total), '实际发放金额 + 锁定金额', 'total'],
    ['实际发放金额', money(totals.paid), '三方直接到账 + 官方到期到账', 'paid'],
    ['锁定金额', money(totals.locked), '官方充值订单尚在60天锁定期内', 'locked'],
  ];
  adminLayout('overview', `
    ${adminHeading('充值返现', '参与身份 · 超级主播或优质主播；身份取消后历史收益继续到账。', '<a class="button primary" href="#config">活动配置 ↗</a>')}
    <div class="admin-period">${phasePill()} <span>活动开放时间</span>${windowDates()}</div>
    <section class="metrics" aria-label="全部历史收益统计">${metrics.map(([name, value, note, key]) => `<article class="metric"><span>${name}</span><strong data-metric="${key}">${value}</strong><small>${note}</small></article>`).join('')}</section>
    <section class="card table-card"><div class="table-intro"><div><h2>邀请者列表</h2><p>邀请时间筛选影响人数和名单，收益汇总保留全部历史。</p></div>
      <form class="admin-search" id="admin-filter" role="search">
        <label class="sr-only" for="admin-id">邀请者 ID</label><input id="admin-id" name="owner" inputmode="numeric" placeholder="输入邀请者 ID">
        <label class="sr-only" for="admin-range">邀请时间范围</label><select id="admin-range" name="range">${rangeOptions(adminRange)}</select>
        <button type="submit" class="primary">查询</button><button type="button" id="admin-reset">重置</button></form></div>
      <div id="admin-results" aria-live="polite"></div></section>${demoControls()}`);
  const form = root.querySelector('#admin-filter');
  form.elements.owner.value = adminId;
  const show = () => {
    const owners = inviters.filter(owner => !adminId || owner.id === adminId);
    root.querySelector('#admin-results').innerHTML = owners.length ? `<div class="table-wrap"><table>
      <thead><tr><th>邀请者 / ID</th><th>当前特殊身份</th><th class="number">${adminRange === 'recent' ? '近30天' : '历史'}邀请人数</th>
        <th class="number">累计收益</th><th class="number">实际发放</th><th class="number">锁定金额</th><th>操作</th></tr></thead>
      <tbody>${owners.map(owner => {
        const s = sum(rows.filter(row => row.owner === owner.id));
        return `<tr><td><div class="person">${avatar(owner)}<div><strong>${owner.name}</strong><small>${owner.id}</small></div></div></td>
          <td>${identityText(owner)}</td><td class="number">${people(owner.id, adminRange).length}</td>
          <td class="number bold">${money(s.total)}</td><td class="number">${money(s.paid)}</td><td class="number">${money(s.locked)}</td>
          <td><button type="button" class="text-button" data-owner="${owner.id}">查看明细</button></td></tr>`;
      }).join('')}</tbody></table></div><div class="table-end">共${owners.length}位邀请者<span>金额单位 USD · 全部历史收益</span></div>` : empty('未找到邀请者');
    root.querySelectorAll('[data-owner]').forEach(button => button.onclick = () => {
      detail = inviters.find(owner => owner.id === button.dataset.owner);
      detailTab = 'people'; detailId = detailType = detailStatus = detailOrder = ''; renderDetail();
    });
  };
  form.onsubmit = event => { event.preventDefault(); adminId = form.elements.owner.value.trim(); adminRange = form.elements.range.value; show(); };
  root.querySelector('#admin-reset').onclick = () => { adminId = ''; adminRange = 'recent'; form.reset(); form.elements.range.value = 'recent'; show(); };
  show(); bindDemo();
}
function detailPeople() {
  const users = people(detail.id, adminRange);
  return `<p class="detail-note">${adminRange === 'recent' ? '按当前时刻筛选近30天邀请用户' : '全部历史邀请关系'} · 历史收益持续保留</p>` +
    (users.length ? `<div class="table-wrap"><table><thead><tr><th>被邀请人 / ID</th><th>邀请时间</th><th class="number">总贡献</th><th class="number">锁定收益</th><th>操作</th></tr></thead>
      <tbody>${users.map(user => {
        const s = sum(rewardRows().filter(row => row.owner === detail.id && row.user === user.id));
        return `<tr><td><div class="person">${avatar(user)}<div>${user.name}<small>${user.id}</small></div></div></td>
          <td class="mono">${displayTime(user.bound)}</td><td class="number">${money(s.total)}</td><td class="number">${money(s.locked)}</td>
          <td><button type="button" class="text-button" data-person="${user.id}">查收益流水</button></td></tr>`;
      }).join('')}</tbody></table></div>` : empty('该时间范围暂无邀请用户', '可关闭抽屉并切换为全部历史邀请。'));
}
function detailLedger() {
  const records = rewardRows().filter(row => row.owner === detail.id && (!detailId || row.user === detailId) &&
    (!detailType || row.type === detailType) && (!detailStatus || row.status === detailStatus));
  return `<p class="detail-note">按原受益者查询全部历史奖励，含已超出近30天邀请范围的用户。</p>
    <form class="detail-filters" id="detail-filter" role="search">
      <label>被邀请人 ID<input name="user" inputmode="numeric" placeholder="输入 ID"></label>
      <label>充值来源<select name="type"><option value="">全部</option><option value="official">官方充值</option><option value="third">三方充值</option></select></label>
      <label>奖励状态<select name="status"><option value="">全部</option><option value="paid">已发放</option><option value="locked">锁定中</option></select></label>
      <button type="submit" class="primary">查询</button><button type="button" id="detail-reset">重置</button></form>
    ${records.length ? `<div class="table-wrap"><table><thead><tr><th>提成 / 充值成功时间</th><th>被邀请人</th><th>来源</th><th class="number">消费金币</th>
      <th class="number">比例</th><th class="number">钻石奖励</th><th>状态 / 锁定到期</th></tr></thead>
      <tbody>${records.map(row => `<tr>
        <td><button type="button" class="text-button mono" data-order="${row.id}" aria-expanded="${detailOrder === row.id}">${row.id}</button><small class="mono">${displayTime(row.time)}</small></td>
        <td class="mono">${row.user}</td><td>${labels[row.type]}</td><td class="number">${integer(row.coins)}</td><td class="number">${row.rate}%</td>
        <td class="number bold">${integer(row.diamonds)}</td><td><span class="pill ${row.status}">${labels[row.status]}</span>${row.due ? `<small class="mono">${displayTime(row.due)}</small>` : '<small>直接到账</small>'}</td></tr>
        ${detailOrder === row.id ? `<tr class="order-info"><td colspan="7"><div>
          <span>原充值订单 <b>${row.transaction}</b></span><span>渠道 <b>${row.channel}</b></span><span>受益者 ID <b>${row.owner}</b></span>
          <span>成功时特殊身份 <b>${row.identity}</b></span><span>邀请时间 <b>${displayTime(row.bound)}</b></span><span>锁定比例 <b>V${row.version} · ${row.rate}%</b></span>
          <span>充值金额 <b>${money(row.coins)}</b></span><span>奖励金额 <b>${money(row.diamonds)}</b></span>
          <span>锁定起点 <b>${row.due ? displayTime(row.time) : '三方直接到账'}</b></span>
          <span>锁定到期 <b>${row.due ? displayTime(row.due) : '三方直接到账'}</b></span>
          <span>实际到账 <b>${row.paidAt ? displayTime(row.paidAt) : '待到期划拨'}</b></span>
          <span>资产流水 <b>${row.status === 'paid' ? 'WL-' : 'LK-'}${row.id.slice(3)}</b></span>
        </div></td></tr>` : ''}`).join('')}</tbody></table></div><div class="table-end">共${records.length}笔<span>Sano Time · UTC+8</span></div>` : empty('暂无匹配的收益流水')}`;
}
function renderDetail(focusSelector) {
  const stats = sum(rewardRows().filter(row => row.owner === detail.id));
  openPanel('充值返现明细', `${detail.name} · ID ${detail.id} · 当前${identityText(detail)}`, `
    <div class="detail-summary">
      <div><span>${adminRange === 'recent' ? '近30天' : '历史'}邀请人数</span><strong>${people(detail.id, adminRange).length}</strong></div>
      <div><span>累计收益</span><strong>${money(stats.total)}</strong></div><div><span>实际发放</span><strong>${money(stats.paid)}</strong></div>
      <div><span>锁定金额</span><strong>${money(stats.locked)}</strong></div></div>
    <div class="switcher"><button type="button" id="tab-people" aria-pressed="${detailTab === 'people'}">邀请用户</button>
      <button type="button" id="tab-ledger" aria-pressed="${detailTab === 'ledger'}">收益流水</button></div>
    <div class="card table-card detail-table">${detailTab === 'people' ? detailPeople() : detailLedger()}</div>`, 'drawer');
  panel.querySelector('#tab-people').onclick = () => { detailTab = 'people'; renderDetail('#tab-people'); };
  panel.querySelector('#tab-ledger').onclick = () => { detailTab = 'ledger'; renderDetail('#tab-ledger'); };
  panel.querySelectorAll('[data-person]').forEach(button => button.onclick = () => {
    detailTab = 'ledger'; detailId = button.dataset.person; detailType = detailStatus = detailOrder = ''; renderDetail('#detail-filter input');
  });
  const form = panel.querySelector('#detail-filter');
  if (form) {
    form.elements.user.value = detailId; form.elements.type.value = detailType; form.elements.status.value = detailStatus;
    form.onsubmit = event => {
      event.preventDefault(); detailId = form.elements.user.value.trim(); detailType = form.elements.type.value;
      detailStatus = form.elements.status.value; detailOrder = ''; renderDetail('#detail-filter input');
    };
    panel.querySelector('#detail-reset').onclick = () => { detailId = detailType = detailStatus = detailOrder = ''; renderDetail('#detail-filter input'); };
  }
  panel.querySelectorAll('[data-order]').forEach(button => button.onclick = () => {
    detailOrder = detailOrder === button.dataset.order ? '' : button.dataset.order; renderDetail(`[data-order="${button.dataset.order}"]`);
  });
  if (focusSelector) panel.querySelector(focusSelector)?.focus({ preventScroll: true });
}
function renderConfig() {
  const cfg = current();
  adminLayout('config', `
    ${adminHeading('活动配置', '配置官方与三方充值提成比例。', '<div class="heading-actions"><a class="button" href="#h5">预览 H5</a><a class="button" href="#admin">返回总览</a></div>')}
    <form class="card config-card" id="config-form" novalidate>
      <div class="config-head"><div><h2>当前配置</h2><p>V${cfg.number} · 生效 ${displayTime(cfg.effective)} Sano Time</p></div>${phasePill()}</div>
      <section class="config-section"><h3>参与范围</h3><p>超级主播或优质主播任意一种特殊身份 · 每笔充值成功时判断</p>
        <p class="config-note">已产生提成固定归属原受益者，身份取消后继续按原订单到账。</p></section>
      <section class="config-section"><h3>邀请统计与到账规则</h3><p>充值成功时筛选近30天邀请用户 · 邀请关系长期保留</p>
        <p class="config-note">官方充值按原订单成功时间锁定60天，到期划拨；三方充值（含币商消费金币）直接到账。</p></section>
      <section class="config-section"><h3>活动开放时间 <span>Sano Time · UTC+8</span></h3>
        <div class="field-grid"><label>开始时间<input type="datetime-local" name="start" required value="${cfg.start.slice(0, 16)}"></label>
          <label>结束时间<input type="datetime-local" name="end" required value="${cfg.end.slice(0, 16)}"></label></div></section>
      <section class="config-section"><h3>充值提成</h3><div class="field-grid">
        <label>官方充值提成比例<div class="suffix"><input name="official" type="number" min="0" max="100" step="0.01" required value="${cfg.official}"><span>%</span></div></label>
        <label>三方充值提成比例（含币商）<div class="suffix"><input name="third" type="number" min="0" max="100" step="0.01" required value="${cfg.third}"><span>%</span></div></label>
      </div><p class="config-note">每笔锁定成功时生效的比例和受益者，官方订单同时记录原锁定到期时间。</p></section>
      <p class="form-error" id="config-error" role="alert" hidden></p>
      <div class="config-actions"><button type="submit" class="primary">保存配置</button><button type="reset">还原</button></div>
    </form>
    <section class="card table-card"><div class="table-intro"><h2>配置版本</h2><small>Sano Time · UTC+8</small></div>
      <div class="table-wrap"><table><thead><tr><th>版本 / 生效时刻</th><th>活动开始</th><th>活动结束</th><th class="number">官方比例</th><th class="number">三方比例</th></tr></thead>
        <tbody>${versions.slice().reverse().map(version => `<tr><td>V${version.number}<small>${displayTime(version.effective)}</small></td><td>${displayTime(version.start)}</td><td>${displayTime(version.end)}</td><td class="number">${version.official}%</td><td class="number">${version.third}%</td></tr>`).join('')}</tbody></table></div></section>`);
  const form = root.querySelector('#config-form');
  const error = root.querySelector('#config-error');
  form.onreset = () => { error.hidden = true; };
  form.onsubmit = event => {
    event.preventDefault();
    const { start, end, official, third } = form.elements;
    const invalidRate = [official, third].find(input => !input.validity.valid);
    let invalidField;
    if (!start.value || !end.value) { error.textContent = '请填写活动开始和结束时间。'; invalidField = start.value ? end : start; }
    else if (start.value >= end.value) { error.textContent = '活动结束时间须晚于开始时间。'; invalidField = end; }
    else if (invalidRate) { error.textContent = '提成比例须在0%至100%之间，最多保留两位小数。'; invalidField = invalidRate; }
    if (invalidField) { error.hidden = false; invalidField.focus(); return; }
    const next = { start: seconds(start.value), end: seconds(end.value), official: +official.value, third: +third.value };
    if (Object.entries(next).every(([key, value]) => value === cfg[key])) { announce('配置与当前版本一致'); return; }
    clock = fromTimestamp(timestamp(now()) + 1000);
    versions.push({ ...next, number: cfg.number + 1, effective: clock });
    renderConfig(); root.querySelector('button[type="submit"]').focus(); announce('配置已保存');
  };
}
function announce(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.hidden = false;
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2500);
}

function openPanel(title, caption, body, layout) {
  const isOpen = panel.open;
  const scroll = panel.querySelector('.panel-body')?.scrollTop || 0;
  panel.className = layout;
  panel.innerHTML = `<header class="panel-head"><div><h2 id="panel-title">${title}</h2><p>${caption}</p></div>
    <button type="button" class="close" aria-label="关闭">×</button></header>
    <div class="panel-body">${body}</div>
    <footer class="panel-foot"><button type="button" class="${layout === 'sheet' ? 'primary' : ''}">关闭</button></footer>`;
  panel.querySelectorAll('.close, .panel-foot button').forEach(button => button.onclick = () => panel.close());
  if (isOpen) {
    panel.querySelector('.panel-body').scrollTop = scroll;
  } else {
    returnFocus = document.activeElement;
    panel.showModal();
    document.body.classList.add('panel-open');
  }
}

panel.addEventListener('close', () => {
  document.body.classList.remove('panel-open');
  if (returnFocus?.isConnected) returnFocus.focus();
  returnFocus = null;
});

function render() {
  if (panel.open) panel.close();
  const page = route();
  document.body.className = ['admin', 'config'].includes(page) ? 'desktop' : 'mobile';
  if (page === 'profile') renderProfile();
  else if (page === 'config') renderConfig();
  else if (page === 'admin') renderAdmin();
  else renderH5();
}
window.addEventListener('hashchange', () => {
  h5Id = ''; adminId = '';
  render(); window.scrollTo(0, 0);
});
render();
