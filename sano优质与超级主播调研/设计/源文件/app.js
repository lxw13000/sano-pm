"use strict";

const settings = new URLSearchParams(location.search);
const app = document.getElementById("app");
const demoHosts = new Map([["100001", "Maya"], ["100002", "Luna"]]);
const savedLocally = new Set();
const receiptPrefix = "sano-host-survey-v1.1:";
const completedKey = receiptPrefix + "completed";

const ratings = [
  ["5", "很满意"], ["4", "比较满意"], ["3", "一般"], ["2", "不太满意"], ["1", "很不满意"],
];
const policy = [
  ["weekly", "每周总直播时长"], ["peak", "每天高峰时段直播时长"], ["share", "分享任务"],
  ["income", "收益要求或档位门槛"], ["reward", "奖励金额或档位设置"],
  ["settlement", "收益统计或奖励发放"], ["other", "其他"],
];
const improvements = [
  ["audience", "房间观众和互动", [["new", "新观众少"], ["quiet", "进房后很少有人互动"], ["find", "常来的观众不容易找到我的房间"]]],
  ["live", "直播功能和稳定性", [["lag", "卡顿或掉线"], ["av", "画面或声音"], ["pk", "连麦或 PK"], ["entry", "开播提醒或房间分享"]]],
  ["events", "平台活动和奖励", [["play", "玩法不吸引人"], ["bar", "门槛高"], ["rules", "规则不清楚"], ["prize", "奖励吸引力不足"]]],
  ["pay", "充值、送礼或结算", [["methods", "支付方式少"], ["price", "充值价格"], ["gift", "送礼体验"], ["payout", "主播结算或提现"]]],
  ["policy", "主播任务和奖励政策", policy],
  ["support", "客服和运营支持", [["entry", "找不到处理入口"], ["slow", "回复慢"], ["unresolved", "问题没有解决"]]],
  ["other", "其他"], ["none", "暂时没有"],
];
const inviteStatuses = [
  ["sent", "有，发出过邀请"], ["thought", "想过，但没发出邀请"],
  ["unconsidered", "有可以联系的人，但没考虑过邀请"], ["none", "目前没有能直接联系的外站支持者"],
];
const outcomes = [
  ["declined", "没回应或婉拒"], ["not_downloaded", "还没下载"], ["downloaded", "下载了但没注册"],
  ["registered", "注册了但没进我的房间"], ["visited", "进过我的房间"],
  ["returned", "进房之后又回来过"], ["unknown", "我不清楚"],
];
const unsentReasons = [
  ["disturb", "怕打扰对方"], ["occasion", "没有合适的直播或活动可约"], ["time", "开播时间对不上"],
  ["room", "担心对方找不到我，或进房后体验不好"], ["relationship", "担心影响原平台或公会关系"],
  ["benefit", "邀请对我的收益帮助不明确"], ["other", "其他"],
];
const audiences = [
  ["host", "外站主播", "邀请一位外站主播来 Sano 试播一场"],
  ["fan", "经常充值或送礼的支持者", "邀请一位外站经常充值或送礼的支持者来看你一场直播"],
  ["guild", "公会负责人或上级公会", "把熟悉的公会负责人或上级公会介绍给 Sano 运营聊一聊"],
];
const intentions = [
  ["yes", "愿意试"], ["conditional", "要看条件"], ["no", "暂不考虑"], ["none", "目前没有合适的人选"],
];
const hostBarriers = [
  ["income", "收入或分成吸引力不足"], ["spenders", "担心 Sano 消费用户少"], ["trust", "对平台或结算缺乏信任"],
  ["relationships", "原平台或公会合作关系"], ["onboarding", "入驻或试播流程麻烦"],
];
const fanBarriers = [
  ["familiar", "常看的主播或朋友还在原平台"], ["vip", "原平台 VIP 等级或权益更有吸引力"],
  ["trust", "不熟悉 Sano 或担心充值安全"], ["payment", "支付方式或价格不合适"],
  ["content", "没有想看的直播或活动"], ["entry", "下载、注册或找房麻烦"],
];
const resources = [
  ["link", "专属链接直达我的直播间，并能提醒对方开播"],
  ["event", "运营帮我策划一场值得邀请朋友来的 PK、派对或专场"],
  ["vip", "给受邀支持者 VIP 体验或商城道具"],
  ["support", "协助解决对方的注册、充值或客服问题"],
  ["reward", "邀请达到约定条件后，给我一次性奖励"],
  ["share", "对方后续消费时，我在约定期限内获得收益"],
  ["introduce", "运营协助我对接想引荐的主播或公会"],
  ["other", "其他"], ["none", "近期没有邀请计划"],
];
const platforms = [
  ["bigo", "BIGO"], ["mico", "MICO"], ["poppo", "Poppo"], ["niki", "Niki Live"],
  ["other", "其他平台"], ["none", "没参加过或想不起来"],
];
const formats = [
  ["pk", "PK"], ["family", "团队或家族赛"], ["party", "节日派对或小游戏"],
  ["talent", "直播才艺活动"], ["gift", "送礼榜或礼物收集"], ["other", "其他"],
];
const mechanics = [
  ["access", "普通观众也容易参加"], ["milestone", "完成目标就有奖励"], ["rank", "排名奖金或曝光"],
  ["fan", "支持者也能拿到奖励或权益"], ["item", "专属礼物、装扮或称号"], ["fun", "主要是玩法好玩"],
];

let answers = {};
let step = completedInTab() ? 6 : 0;
let enteredId = "";
let foundHost = null;
let confirmedHost = null;
let lookupError = "";
let lookupPending = false;
let sending = false;
let triedSubmit = false;
const titles = ["开播体验", "邀请经历", "邀请对象与支持", "竞品活动"];

function completedInTab() {
  if (history.state?.sanoSurveyCompleted) return true;
  try {
    return sessionStorage.getItem(completedKey) === "yes";
  } catch {
    return false;
  }
}

function hasSaved(id) {
  if (savedLocally.has(id)) return true;
  try {
    return localStorage.getItem(receiptPrefix + id) !== null;
  } catch {
    return false;
  }
}

function saveLocally(id) {
  savedLocally.add(id);
  try {
    localStorage.setItem(receiptPrefix + id, JSON.stringify({ id, answers, savedAt: new Date().toISOString() }));
  } catch {
    // Some browsers restrict storage for local files.
  }
}

function showThanks() {
  try {
    history.replaceState({ sanoSurveyCompleted: true }, "");
    sessionStorage.setItem(completedKey, "yes");
  } catch {
    // The terminal view still applies for the current document.
  }
  sending = false;
  answers = {};
  foundHost = null;
  confirmedHost = null;
  step = 6;
  render(true);
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

function choices(name, title, options, { required = true, compact = false, hint = "" } = {}) {
  return `<fieldset id="field-${name}" tabindex="-1"${required ? ' data-required' : ''}>
    <legend>${title}</legend>
    ${hint ? `<p class="note">${hint}</p>` : ""}
    <div class="choices${compact ? " compact" : ""}">
      ${options.map(([key, label]) => `<label class="choice"><input type="radio" name="${name}" value="${key}"${answers[name] === key ? " checked" : ""}><span>${label}</span></label>`).join("")}
    </div>
    <p id="error-${name}" class="error" role="alert" hidden>请选择一项后继续。</p>
  </fieldset>`;
}

function textField(name, label, placeholder = "简单写一句就好", limit = 120) {
  return `<label class="field-title" for="${name}">${label} <span class="optional">（选填）</span></label>
    <textarea id="${name}" name="${name}" maxlength="${limit}" placeholder="${placeholder}" rows="2">${escapeHtml(answers[name])}</textarea>`;
}

function card(content) {
  return `<section class="card">${content}</section>`;
}

function subquestion(content) {
  return `<div class="subquestion">${content}</div>`;
}

function candidateAudiences() {
  return audiences.filter(([key]) => answers[`intent_${key}`] && answers[`intent_${key}`] !== "none");
}

function experiencePage() {
  const detail = improvements.find(([key]) => key === answers.improvement)?.[2];
  return card(choices("rating", "1. 过去 30 天，你对在 Sano 开播的整体体验满意吗？", ratings, { compact: true })
    + (answers.rating ? subquestion(textField("rating_reason", "你为什么给出这个评价？", "可以写最影响你感受的一件事")) : ""))
    + card(choices("improvement", "2. 如果 Sano 下个月只能先改一件事，你最希望改什么？", improvements)
      + (detail ? subquestion(choices("improvement_detail", "具体希望改什么？", detail)) : "")
      + (answers.improvement === "other" ? subquestion(textField("improvement_other", "你希望改什么？")) : ""));
}

function invitePage() {
  let followup = "";
  if (answers.invite_status === "sent") {
    followup = card(choices("outcome", "4. 最近一次，对方走到了哪一步？", outcomes)
      + subquestion(textField("outcome_feedback", "对方有没有亲口说过哪里不方便，或者为什么又回来了？")));
  } else if (answers.invite_status === "thought") {
    followup = card(choices("unsent_reason", "4. 当时最主要的顾虑是什么？", unsentReasons)
      + (answers.unsent_reason === "other" ? subquestion(textField("unsent_other", "当时最主要的顾虑是什么？")) : ""));
  }
  return card(choices("invite_status", "3. 过去 30 天，你有没有直接邀请过一位在其他平台常来看你直播的人来 Sano？", inviteStatuses, {
    hint: "例如私聊、语音或当面约对方来看一场。",
  })) + followup;
}

function resourcesPage() {
  const possible = candidateAudiences();
  const reasons = answers.barrier_target === "fan" ? fanBarriers : hostBarriers;
  const barrier = possible.length ? card(
    choices("barrier_target", "6. 想到一个你最有可能介绍的对象，对方来 Sano 试一次最大的障碍是什么？", possible, {
      hint: "先选择你想到的是哪一类人。",
    }) + (answers.barrier_target ? subquestion(choices("barrier", "你觉得最大的障碍是什么？", [
      ...reasons, ["none", "没有明显障碍"], ["other", "其他"], ["unknown", "不清楚"],
    ]) + (answers.barrier === "other" ? subquestion(textField("barrier_other", "你想到的障碍是什么？")) : "")) : ""),
  ) : "";
  return card(`<h2>5. 未来 30 天，如果有合适机会，你愿意做下面这些事吗？</h2>
    ${audiences.map(([key, , title]) => subquestion(choices(`intent_${key}`, title, intentions, { compact: true }))).join("")}`)
    + barrier
    + card(choices("resource", "7. 如果 Sano 下周只能提供一项支持，哪项最能让你愿意发出下一次邀请？", resources)
      + (answers.resource === "other" ? subquestion(textField("resource_other", "你希望获得哪项支持？")) : ""));
}

function competitorPage() {
  const hasEvent = answers.platform && answers.platform !== "none";
  return card(choices("platform", "8. 在其他平台，你参加过哪类活动，最愿意主动叫自己的支持者来？", platforms, {
    required: false, compact: true, hint: "选答。可以直接提交问卷。",
  }) + (hasEvent ? subquestion(choices("format", "你最喜欢哪种玩法？", formats, { compact: true }))
    + subquestion(choices("mechanic", "最吸引你的是哪一项？", mechanics, { compact: true }))
    + subquestion(textField("event_name", "记得的话，可以写下活动名", "活动名称", 60)) : ""))
    + '<p id="submit-error" class="error" role="alert" hidden></p>';
}

function actionBar(primary, back = false) {
  return `<div class="action-bar">
    ${back ? '<button type="button" class="button secondary" data-action="back">上一步</button>' : ""}
    ${primary ? `<button type="submit" class="button primary">${primary}</button>` : ""}
  </div>`;
}

function identityPage() {
  const hostCard = foundHost ? card(`<h2 id="account-match" tabindex="-1">请确认主播账号</h2>
    <dl class="account-details">
      <div><dt>主播昵称</dt><dd>${escapeHtml(foundHost.nickname)}</dd></div>
      <div><dt>主播 ID</dt><dd>${escapeHtml(foundHost.id)}</dd></div>
    </dl>
    <p class="note">请核对以上信息，确认后开始填写。</p>`) : "";
  return `<form novalidate>
    <div class="content">
      <div class="progress"><h1 tabindex="-1">确认主播账号</h1></div>
      ${card(`<label for="host-id" class="field-title">主播 ID</label>
        <div class="lookup-row">
          <input id="host-id" name="host_id" type="text" enterkeyhint="search" autocomplete="off"
            spellcheck="false" placeholder="输入主播 ID" value="${escapeHtml(enteredId)}" aria-describedby="lookup-hint lookup-error">
          <button type="button" class="button secondary" data-action="lookup"${lookupPending ? " disabled" : ""}>${lookupPending ? "查询中…" : "查询"}</button>
        </div>
        <p class="note lookup-hint" id="lookup-hint">原型演示 ID · 100001、100002</p>
        <p id="lookup-error" class="error" role="alert"${lookupError ? "" : " hidden"}>${escapeHtml(lookupError)}</p>`)}
      ${hostCard}
    </div>
    ${actionBar(foundHost ? "确认并填写" : "", true)}
  </form>`;
}

function render(focusHeading = false) {
  if (step === 0) {
    app.innerHTML = `<form novalidate>
      <div class="content">
        <section class="hero">
          <h1 tabindex="-1">主播体验与<br>邀请调研</h1>
          <p>想听听你最近在 Sano 的开播体验，以及邀请朋友来看直播时遇到的情况。没有邀请过，也可以填写。</p>
          <span class="estimate">约 3 分钟</span>
        </section>
        <p class="note intro-note">使用主播 ID 查询并确认账号。答卷提交后即锁定。</p>
      </div>
      ${actionBar("开始调研")}
    </form>`;
  } else if (step === 1) {
    app.innerHTML = identityPage();
  } else if (step === 6) {
    app.innerHTML = `<div class="content"><section class="card end">
      <span class="brand-icon" aria-hidden="true">✓</span>
      <h1 tabindex="-1">感谢提交</h1>
      <p class="note">谢谢你分享真实的开播和邀请经历。</p>
    </section></div>`;
  } else {
    const index = step - 2;
    const page = [experiencePage, invitePage, resourcesPage, competitorPage][index];
    app.innerHTML = `<form novalidate>
      <div class="content">
        <div class="progress">
          <div class="step-label">第 ${index + 1} / 4 步</div>
          <div class="segments" aria-hidden="true">${titles.map((_, i) => `<span class="${i <= index ? "filled" : ""}"></span>`).join("")}</div>
          <h1 tabindex="-1">${titles[index]}</h1>
        </div>
        ${page()}
        ${step === 5 ? '<p class="note save-note">请确认答案，提交后即锁定。</p>' : ""}
      </div>
      ${actionBar(step === 5 ? "保存并提交" : "下一步", true)}
    </form>`;
  }
  if (focusHeading) {
    window.scrollTo(0, 0);
    app.querySelector("h1").focus({ preventScroll: true });
  }
}

function lookupHost() {
  if (lookupPending) return;
  const id = enteredId.trim();
  lookupError = "";
  foundHost = null;
  if (!id) {
    lookupError = "请输入主播 ID。";
    render();
    document.getElementById("host-id").focus();
    return;
  }
  lookupPending = true;
  render();
  window.setTimeout(() => {
    lookupPending = false;
    if (step !== 1) return;
    if (id !== enteredId.trim()) {
      document.querySelector('[data-action="lookup"]').disabled = false;
      document.querySelector('[data-action="lookup"]').textContent = "查询";
      return;
    }
    const nickname = demoHosts.get(id);
    foundHost = nickname ? { id, nickname } : null;
    if (!foundHost) lookupError = "未找到该主播，请核对 ID 后重试。";
    render();
    document.getElementById(foundHost ? "account-match" : "host-id").focus();
  }, 220);
}

function clear(...fields) {
  fields.forEach(field => delete answers[field]);
}

function resetDependentAnswers(name) {
  switch (name) {
    case "improvement":
      clear("improvement_detail", "improvement_other");
      break;
    case "invite_status":
      clear("outcome", "outcome_feedback", "unsent_reason", "unsent_other");
      break;
    case "unsent_reason":
      clear("unsent_other");
      break;
    case "barrier_target":
      clear("barrier", "barrier_other");
      break;
    case "barrier":
      clear("barrier_other");
      break;
    case "resource":
      clear("resource_other");
      break;
    case "platform":
      clear("format", "mechanic", "event_name");
      break;
    default:
      if (name.startsWith("intent_") && !candidateAudiences().some(([key]) => key === answers.barrier_target)) {
        clear("barrier_target", "barrier", "barrier_other");
      }
  }
}

app.addEventListener("input", event => {
  if (event.target.matches("textarea")) answers[event.target.name] = event.target.value;
  if (event.target.id === "host-id") {
    enteredId = event.target.value;
    if (!foundHost && !lookupError) return;
    foundHost = null;
    lookupError = "";
    const caret = event.target.selectionStart;
    render();
    const field = document.getElementById("host-id");
    field.focus({ preventScroll: true });
    field.setSelectionRange(caret, caret);
  }
});

app.addEventListener("change", event => {
  const input = event.target;
  if (!input.matches('input[type="radio"]')) return;
  const { name, value } = input;
  answers[name] = value;
  const dynamic = ["rating", "improvement", "invite_status", "unsent_reason", "barrier_target", "barrier", "resource", "platform"];
  if (dynamic.includes(name) || name.startsWith("intent_")) {
    resetDependentAnswers(name);
    render();
    app.querySelector(`input[name="${name}"]:checked`)?.focus({ preventScroll: true });
  } else {
    const field = document.getElementById(`field-${name}`);
    field.removeAttribute("aria-describedby");
    document.getElementById(`error-${name}`).hidden = true;
  }
});

function validate() {
  const invalid = [...app.querySelectorAll("[data-required]")].find(field => !field.querySelector("input:checked"));
  if (!invalid) return true;
  const error = invalid.querySelector(".error");
  invalid.setAttribute("aria-describedby", error.id);
  error.hidden = false;
  invalid.focus({ preventScroll: true });
  invalid.scrollIntoView({ block: "center" });
  return false;
}

app.addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button || sending || step === 6) return;
  if (button.dataset.action === "lookup") {
    lookupHost();
  } else if (!lookupPending) {
    step -= 1;
    render(true);
  }
});

app.addEventListener("submit", event => {
  event.preventDefault();
  if (sending || step === 6) return;
  if (step === 1) {
    if (!foundHost) {
      lookupHost();
      return;
    }
    if (hasSaved(foundHost.id)) {
      showThanks();
      return;
    }
    if (confirmedHost?.id !== foundHost.id) answers = {};
    confirmedHost = foundHost;
  }
  if (!validate()) return;
  if (step < 5) {
    step += 1;
    render(true);
    return;
  }
  if (!confirmedHost) {
    step = 1;
    render(true);
    return;
  }
  sending = true;
  const button = event.target.querySelector('button[type="submit"]');
  const back = event.target.querySelector('[data-action="back"]');
  const error = document.getElementById("submit-error");
  button.disabled = true;
  back.disabled = true;
  button.textContent = "保存中…";
  error.hidden = true;
  window.setTimeout(() => {
    if (step === 6) return;
    sending = false;
    if (settings.get("scenario") === "retry" && !triedSubmit) {
      triedSubmit = true;
      error.textContent = "暂时提交失败，已保留答案，请重试。";
      error.hidden = false;
      button.disabled = false;
      back.disabled = false;
      button.textContent = "重新提交";
      error.scrollIntoView({ block: "center" });
      button.focus({ preventScroll: true });
      return;
    }
    if (!hasSaved(confirmedHost.id)) saveLocally(confirmedHost.id);
    showThanks();
  }, 380);
});

function restoreSubmittedView() {
  if (step !== 6 && (completedInTab() || (step >= 2 && confirmedHost && hasSaved(confirmedHost.id)))) {
    showThanks();
  }
}

window.addEventListener("pageshow", restoreSubmittedView);
window.addEventListener("storage", restoreSubmittedView);
render();
