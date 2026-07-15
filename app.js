import { buildAudit, buildBrief, FEATURE_RULES } from "./lib/audit.mjs";

const nameInput = document.querySelector("#app-name");
const startButton = document.querySelector("#start-button");
const emptyState = document.querySelector("#empty-state");
const results = document.querySelector("#results");
const featureInputs = [...document.querySelectorAll('.choice-grid input[type="checkbox"]')];
const completed = new Set();
let selected = [];

function escapeHtml(value) {
  return value.replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[char]);
}

function renderError(message) {
  emptyState.hidden = true;
  results.hidden = false;
  results.innerHTML = `<div class="error-state" role="alert"><strong>Not enough to map yet</strong><p>${message}</p></div>`;
}

function render() {
  const audit = buildAudit(selected, completed);
  const appName = nameInput.value.trim() || "Your app";
  results.innerHTML = `
    <div class="score-card">
      <div class="score-ring" style="--score:${audit.score * 3.6}deg"><span><b>${audit.score}%</b><small>confirmed</small></span></div>
      <div><p class="result-kicker">Current preflight</p><h3>${escapeHtml(appName)} has ${audit.gaps.length} open ${audit.gaps.length === 1 ? "detail" : "details"}.</h3><p>Confirm only what is true in the current build. The score updates as your team resolves the evidence.</p></div>
    </div>
    <div class="section-title"><span>Data journeys</span><small>${audit.features.length} mapped</small></div>
    <div class="journey-list">
      ${audit.features.map((key) => {
        const rule = FEATURE_RULES[key];
        return `<article class="journey-card ${rule.color}"><header><span>${escapeHtml(rule.label)}</span><small>${rule.checks.length} checks</small></header><div class="route">${rule.route.map((node, index) => `<span>${escapeHtml(node)}</span>${index < rule.route.length - 1 ? "<b>→</b>" : ""}`).join("")}</div></article>`;
      }).join("")}
    </div>
    <div class="section-title"><span>Evidence checklist</span><small>${audit.completed}/${audit.total} confirmed</small></div>
    <div class="check-list">
      ${audit.checks.map((check) => `<label class="check-row"><input type="checkbox" data-check="${check.id}" ${completed.has(check.id) ? "checked" : ""}/><span class="custom-check" aria-hidden="true">✓</span><span><b>${escapeHtml(check.title)}</b><small>${escapeHtml(check.guidance)}</small></span></label>`).join("")}
    </div>
    <div class="brief-card">
      <div><p class="result-kicker">Reviewer-note starter</p><h3>Turn the map into a handoff.</h3><p>Copy a structured brief with journeys, open details, and walkthrough prompts.</p></div>
      <button id="copy-brief" class="secondary-button" type="button">Copy brief</button>
      <button id="reset-audit" class="text-button" type="button">Reset</button>
      <span id="copy-status" class="copy-status" role="status"></span>
    </div>`;

  document.querySelectorAll("[data-check]").forEach((input) => {
    input.addEventListener("change", () => {
      if (input.checked) completed.add(input.dataset.check);
      else completed.delete(input.dataset.check);
      render();
    });
  });

  document.querySelector("#copy-brief").addEventListener("click", async () => {
    const status = document.querySelector("#copy-status");
    try {
      await navigator.clipboard.writeText(buildBrief(nameInput.value, buildAudit(selected, completed)));
      status.textContent = "Brief copied.";
    } catch {
      status.textContent = "Clipboard unavailable. Try a secure browser context.";
    }
  });
  document.querySelector("#reset-audit").addEventListener("click", reset);
}

function startAudit() {
  selected = featureInputs.filter((input) => input.checked).map((input) => input.value);
  if (!nameInput.value.trim()) {
    renderError("Add an app name so the generated brief is specific.");
    nameInput.focus();
    return;
  }
  if (!selected.length) {
    renderError("Choose at least one data surface to create a journey.");
    featureInputs[0].focus();
    return;
  }
  completed.clear();
  emptyState.hidden = true;
  results.hidden = false;
  render();
}

function reset() {
  selected = [];
  completed.clear();
  nameInput.value = "";
  featureInputs.forEach((input) => { input.checked = false; });
  results.hidden = true;
  results.innerHTML = "";
  emptyState.hidden = false;
  nameInput.focus();
}

startButton.addEventListener("click", startAudit);
