const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const source = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const elements = new Map();
const element = id => {
  if (!elements.has(id)) elements.set(id, {
    innerHTML: '', textContent: '', clientWidth: 1440, open: false,
    addEventListener() {}, showModal() { this.open = true; }, close() { this.open = false; },
  });
  return elements.get(id);
};
class FrozenDate extends Date { constructor(...args) { super(...(args.length?args:['2026-12-01T07:30:00Z'])); } static now() { return Date.parse('2026-12-01T07:30:00Z'); } }
const context = vm.createContext({
  document: { getElementById: element, addEventListener() {}, querySelectorAll() { return []; } },
  window: { innerWidth: 1600, addEventListener() {} },
  Intl, Date:FrozenDate, console, setTimeout, clearTimeout,
});
vm.runInContext(source, context, { filename: 'index.html' });
let checks = 0;
const check = (expr, message) => { assert.equal(vm.runInContext(expr, context), true, message); checks++; };

check("sanoParts(new Date('2026-11-30T15:59:59Z')).date === '2026-11-30'", 'UTC+8 午夜前');
check("sanoParts(new Date('2026-11-30T16:00:00Z')).date === '2026-12-01'", 'UTC+8 午夜归属');
check("state.rows.length === 7 && state.rows[0].key === '2026-11-25' && state.rows[6].key === '2026-12-01'", '近7日包括今天');
check("state.rows.every(r => total(r,'finance') === r.channels.google+r.channels.apple+r.channels.user+r.channels.merchant)", '财务充值四渠道合计');
check("state.rows.every(r => total(r,'operations') === r.channels.google+r.channels.apple+r.channels.user+r.channels.resale)", '运营充值排除币商购币');
check("state.rows.every(r => total(r,'operations')-total(r,'finance') === r.channels.resale-r.channels.merchant)", '两类充值差额仅来自币商两个环节');
check("state.rows.every(r => payout(r,'finance') === r.official)", '财务打款不包含Payroll');
check("state.rows.every(r => payout(r,'operations') === r.official+r.payroll)", '运营打款为官方加Payroll');
check("state.rows.every(r => r.channels.resale/10000 === r.resaleCoins/10000)", '到账金币按10000:1折算');
check("state.rows.every(r => r.d0Payers <= r.reg && r.d0Amount === Object.values(r.d0Channels).reduce((a,b)=>a+b,0))", 'D0人数与金额口径');
check("state.rows.every(r => !('merchant' in r.d0Channels))", 'D0排除币商购币');
check("percent(0,0) === '—'", '零分母不显示NaN');

vm.runInContext(`const allCopy=JSON.parse(JSON.stringify(state.rows)); const byCountry=COUNTRIES.map(c=>{state.country=c.id;rebuild();return JSON.parse(JSON.stringify(state.rows));}); state.country='ALL'; rebuild();`, context);
for (const field of ['dau','reg','d0Payers','d0Amount','official','payroll','resaleCoins']) {
  check(`allCopy.every((r,i) => r.${field} === byCountry.reduce((s,c)=>s+c[i].${field},0))`, `所有国家等于分国家合计：${field}`);
}
for (const field of ['google','apple','user','merchant','resale']) {
  check(`allCopy.every((r,i) => r.channels.${field} === byCountry.reduce((s,c)=>s+c[i].channels.${field},0))`, `渠道金额国家合计：${field}`);
}
check("['finance','operations'].every(t=>(svgChart(t).match(/<polyline/g)||[]).length===2)", '每张图默认两条总额折线');
check("['finance','operations'].every(t=>(svgChart(t).match(/class=\"hit\"/g)||[]).length===7)", '每张图均支持7日明细');
check("!svgChart('finance').includes('NaN') && !svgChart('operations').includes('undefined')", '图表几何有效');
vm.runInContext("const beforeHide=total(state.rows[6],'finance');state.hidden.finance.add('google');", context);
check("total(state.rows[6],'finance')===beforeHide", '隐藏图例不更改业务合计');
vm.runInContext("state.hidden.finance.clear();const oldRows=JSON.parse(JSON.stringify(state.rows));state.country='BR';rebuild();const beforeRefresh=JSON.parse(JSON.stringify(state.rows));state.version++;state.asOf=new Date(state.asOf.getTime()+60000);rebuild();", context);
check("state.country==='BR'", '刷新保留国家');
check("JSON.stringify(state.rows.slice(0,6))===JSON.stringify(beforeRefresh.slice(0,6))", '刷新不改写历史完整日期');
check("total(state.rows[6],'finance')>total(beforeRefresh[6],'finance')", '刷新模拟新增成功充值');
check("sanoParts(state.asOf).clock==='15:31:00'", '刷新快照推进一分钟');
vm.runInContext("state.country='JP';rebuild();", context);
check("state.rows.every(r=>r.dau===0&&r.reg===0&&r.d0Amount===0&&total(r,'finance')===0&&payout(r,'operations')===0)", '空国家没有伪造收入');
check("svgChart('finance').includes('暂无演示数据')", '空国家显示空态');
vm.runInContext("state.country='ALL';rebuild();renderDetail(6,'operations');", context);
check("document.getElementById('detail-body').innerHTML.includes('Payroll 成功打款') && document.getElementById('detail-body').innerHTML.includes('10,000 金币 = $1')", '运营明细含Payroll与金币换算');
vm.runInContext("renderDetail(6,'finance');", context);
check("!document.getElementById('detail-body').innerHTML.includes('<td>Payroll 成功打款</td>')", '财务打款明细排除Payroll');
assert.equal(/<script[^>]+src=|<link[^>]+href=|fetch\(|XMLHttpRequest|WebSocket/.test(html), false, '应支持离线打开');
checks++;
console.log(`通过 ${checks} 项口径与页面生成检查；HTML 无外部资源依赖。`);
