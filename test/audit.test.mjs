import test from "node:test";
import assert from "node:assert/strict";
import { buildAudit, buildBrief, FEATURE_RULES } from "../lib/audit.mjs";

test("ignores unknown features and starts with every known check open", () => {
  const audit = buildAudit(["third-party-ai", "not-a-feature", "face-data"]);
  assert.deepEqual(audit.features, ["third-party-ai", "face-data"]);
  assert.equal(audit.total, 9);
  assert.equal(audit.completed, 0);
  assert.equal(audit.gaps.length, 9);
  assert.equal(audit.score, 0);
});

test("calculates readiness from applicable checks only", () => {
  const audit = buildAudit(["third-party-ai"], new Set(["ai-provider", "ai-consent"]));
  assert.equal(audit.total, 4);
  assert.equal(audit.completed, 2);
  assert.equal(audit.score, 50);
  assert.deepEqual(audit.gaps.map((gap) => gap.id), ["ai-data", "ai-retention"]);
});

test("builds a specific reviewer handoff with routes and open details", () => {
  const audit = buildAudit(["face-data"], new Set(["face-purpose"]));
  const brief = buildBrief("MirrorFit", audit);
  assert.match(brief, /MirrorFit — App Review data-flow brief/);
  assert.match(brief, /Camera \/ library → Your app → Model \/ storage/);
  assert.match(brief, /Face \/ selfie data — Raw and derived data are distinguished/);
  assert.match(brief, /REVIEWER WALKTHROUGH/);
});

test("completed audits retain a verification warning", () => {
  const keys = ["analytics"];
  const ids = new Set(FEATURE_RULES.analytics.checks.map(([id]) => id));
  const brief = buildBrief("", buildAudit(keys, ids));
  assert.match(brief, /No open ScopeLint checks/);
  assert.match(brief, /Verify all statements/);
  assert.match(brief, /^This app/);
});
